import express, {
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import compression from "compression";
import { getRouteMetadataAndSchema, renderSSRBody, injectSSRHtml } from "./src/utils/ssrRenderer";
import { CANONICAL_SITEMAP_BASE_URL, generateSitemapXml } from "./src/utils/sitemapXml";
import {
  isIndexNowConfigured,
  submitToIndexNow,
  timingSafeBearerMatch,
  validateIndexNowUrls,
} from "./src/server/indexnow";
import {
  GbpIntegrationError,
  loadEncryptedTokenBundle,
  logGbpEvent,
} from "./src/server/gbpStore";
import {
  buildClearStateCookieHeader,
  disconnectGbpConnection,
  fetchAuthorizedAccountsForAdmin,
  fetchAuthorizedLocationsForAdmin,
  fetchAuthorizedReviewsForAdmin,
  getCronSecret,
  getGbpAdminToken,
  getGbpConfigReadiness,
  getPublicGoogleReviews,
  handleGbpOAuthCallback,
  initiateGbpOAuthFlow,
  renderOAuthConnectHtml,
  runScheduledReviewsRefresh,
} from "./src/server/gbpOAuth";
import {
  GalleryStoreError,
  createGalleryVideo,
  deleteGalleryVideo,
  getFeaturedGalleryVideos,
  getGalleryAdminToken,
  getPublicGalleryPage,
  getPublicGalleryVideos,
  listAdminGalleryVideos,
  logGalleryEvent,
  refreshExpiringGalleryThumbnails,
  refreshGalleryVideoThumbnail,
  reorderGalleryCategories,
  reorderGalleryVideos,
  updateGalleryVideo,
  verifySocialVideoUrlWithPlatform,
} from "./src/server/galleryStore";
import { getThumbnailFilePath } from "./src/server/galleryThumbnails";
import { renderAdminGalleryHtml } from "./src/server/adminGalleryHtml";

const app = express();
app.disable("x-powered-by");

const PORT = parseInt(process.env.PORT || "3000", 10);

// Trust first upstream reverse proxy (Vercel / Cloud Run) securely
app.set("trust proxy", 1);

// High-Performance Compression for 98+ PageSpeed
app.use(
  ((compression as any)({
    level: 9,
    threshold: 512,
    filter: (req: any, res: any) => {
      if (req.headers && req.headers["x-no-compression"]) return false;
      return (compression as any).filter ? (compression as any).filter(req, res) : true;
    },
  }) as unknown) as RequestHandler
);

// Performance & Security Headers
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(self), camera=(), microphone=()");
  res.setHeader("Strict-Transport-Security", "max-age=31536000");
  res.setHeader(
    "Content-Security-Policy-Report-Only",
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://images.dmca.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://*.google.com https://*.googleapis.com https://images.dmca.com https://*.fbcdn.net https://*.cdninstagram.com https://*.tiktokcdn.com https://*.tiktokcdn-us.com https://*.tiktokcdn-eu.com; connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://wa.me https://api.whatsapp.com; frame-src 'self' https://www.google.com https://www.googletagmanager.com https://www.instagram.com https://www.tiktok.com https://www.facebook.com https://web.facebook.com; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me https://api.whatsapp.com;"
  );
  next();
});

// Canonical Domain & Protocol 301 Redirects (Single Direct Hop to https://hypertunegarage.pk/)
app.use((req, res, next) => {
  const host = (req.headers.host || "").toLowerCase();
  const rawProto = (req.headers["x-forwarded-proto"] || req.protocol || "https").toString().toLowerCase();
  const proto = rawProto.split(",")[0].trim();

  const isWww = host.startsWith("www.hypertunegarage.pk");
  const isApex = host === "hypertunegarage.pk" || host.startsWith("hypertunegarage.pk:");
  const isHttp = proto === "http";

  // Enforce single direct 301 hop:
  // 1. http://www.hypertunegarage.pk/ -> 301 -> https://hypertunegarage.pk/
  // 2. http://hypertunegarage.pk/     -> 301 -> https://hypertunegarage.pk/
  // 3. https://www.hypertunegarage.pk/ -> 301 -> https://hypertunegarage.pk/
  if ((isWww || isApex) && (isWww || isHttp)) {
    const rawOriginal = req.originalUrl || "/";
    const redirectSuffix =
      resolveServerRedirect(rawOriginal, "https://hypertunegarage.pk") ||
      rawOriginal.replace(/\/{2,}/g, "/");
    const safeSuffix = redirectSuffix.startsWith("/") ? redirectSuffix : `/${redirectSuffix}`;
    return res.redirect(301, `https://hypertunegarage.pk${safeSuffix}`);
  }
  next();
});

app.use(express.json({ limit: "256kb" }));

// Distributed Rate Limiter (Upstash / Vercel KV REST when configured) with Bounded In-Memory Fallback
// NOTE: Without UPSTASH_REDIS_REST_* or KV_REST_API_* env vars, rate limits are enforced per-instance only.
interface RateLimitEntry {
  count: number;
  resetAt: number;
}
const MAX_RATE_LIMIT_ENTRIES = 10000;
const rateLimitStores: Record<string, Map<string, RateLimitEntry>> = {
  booking: new Map(),
  indexnow: new Map(),
  gbpAdmin: new Map(),
  gbpCallback: new Map(),
  gbpPublic: new Map(),
  gbpCron: new Map(),
  galleryPublic: new Map(),
  galleryAdmin: new Map(),
};

type SharedRateLimitReason =
  | "invalid_config_url"
  | "http_error"
  | "invalid_json"
  | "redis_command_error"
  | "malformed_result_tuple"
  | "non_numeric_result"
  | "pipeline_pexpire_failed"
  | "timeout"
  | "network_error";

type SharedRateLimitConfigSource = "UPSTASH_REDIS_REST" | "KV_REST_API";

type RedisErrorClass = "WRONGPASS" | "NOAUTH" | "NOPERM" | "READONLY" | "ERR_SCRIPT" | "ERR_OTHER";

class SharedRateLimitError extends Error {
  public readonly reason: SharedRateLimitReason;
  public readonly httpStatus?: number;
  public readonly redisErrorClass?: RedisErrorClass;
  public readonly configSource?: SharedRateLimitConfigSource;

  constructor(
    reason: SharedRateLimitReason,
    options?: {
      httpStatus?: number;
      redisErrorClass?: RedisErrorClass;
      configSource?: SharedRateLimitConfigSource;
    }
  ) {
    super(`Shared rate-limit failure: ${reason}`);
    this.name = "SharedRateLimitError";
    this.reason = reason;
    this.httpStatus = options?.httpStatus;
    this.redisErrorClass = options?.redisErrorClass;
    this.configSource = options?.configSource;
  }
}

const SHARED_RATE_LIMIT_DEADLINE_MS = 2500;
const RATE_LIMIT_WARN_COOLDOWN_MS = 60000;
const MAX_RATE_LIMIT_WARN_KEYS = 128;
const rateLimitWarnTimestamps = new Map<string, number>();

function shouldEmitRateLimitLog(dedupeKey: string): boolean {
  const now = Date.now();
  const lastLogged = rateLimitWarnTimestamps.get(dedupeKey);
  if (lastLogged !== undefined && now - lastLogged < RATE_LIMIT_WARN_COOLDOWN_MS) {
    return false;
  }

  if (rateLimitWarnTimestamps.size >= MAX_RATE_LIMIT_WARN_KEYS) {
    for (const [k, ts] of rateLimitWarnTimestamps.entries()) {
      if (now - ts >= RATE_LIMIT_WARN_COOLDOWN_MS) {
        rateLimitWarnTimestamps.delete(k);
      }
    }
    if (rateLimitWarnTimestamps.size >= MAX_RATE_LIMIT_WARN_KEYS) {
      const oldestKey = rateLimitWarnTimestamps.keys().next().value;
      if (oldestKey !== undefined) {
        rateLimitWarnTimestamps.delete(oldestKey);
      }
    }
  }

  rateLimitWarnTimestamps.delete(dedupeKey);
  rateLimitWarnTimestamps.set(dedupeKey, now);
  return true;
}

function logRateLimitFallback(
  bucket: string,
  err: unknown,
  explicitReason?: SharedRateLimitReason
): void {
  let reason: SharedRateLimitReason = explicitReason || "network_error";
  let httpStatus: number | undefined;
  let redisErrorClass: RedisErrorClass | undefined;
  let configSource: SharedRateLimitConfigSource | undefined;
  let errorType = err instanceof Error ? err.name : "UnknownError";

  if (err instanceof SharedRateLimitError) {
    reason = err.reason;
    httpStatus = err.httpStatus;
    redisErrorClass = err.redisErrorClass;
    configSource = err.configSource;
    if (reason === "timeout") {
      errorType = "TimeoutError";
    }
  } else if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
    reason = "timeout";
  }

  const dedupeKey = `${bucket}:${reason}:${configSource ?? ""}:${httpStatus ?? ""}:${redisErrorClass ?? ""}`;
  if (!shouldEmitRateLimitLog(dedupeKey)) {
    return;
  }

  console.warn(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      service: "rate_limit",
      event: "shared_rate_limit_fallback",
      bucket,
      errorType,
      reason,
      ...(configSource !== undefined ? { configSource } : {}),
      ...(httpStatus !== undefined ? { httpStatus } : {}),
      ...(redisErrorClass !== undefined ? { redisErrorClass } : {}),
    })
  );
}

function logRateLimitPipelineMode(bucket: string, redisErrorClass: RedisErrorClass): void {
  const dedupeKey = `${bucket}:mode:non_atomic_pipeline:${redisErrorClass}`;
  if (!shouldEmitRateLimitLog(dedupeKey)) {
    return;
  }

  console.warn(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      service: "rate_limit",
      event: "shared_rate_limit_pipeline_fallback",
      bucket,
      mode: "non_atomic_pipeline",
      reason: "eval_unsupported",
      redisErrorClass,
    })
  );
}

function classifyRedisErrorMessage(rawError: string): RedisErrorClass {
  const upper = rawError.toUpperCase();
  if (upper.includes("WRONGPASS")) return "WRONGPASS";
  if (upper.includes("NOAUTH")) return "NOAUTH";
  if (upper.includes("NOPERM")) return "NOPERM";
  if (upper.includes("READONLY")) return "READONLY";
  if (
    upper.includes("EVAL") &&
    (upper.includes("UNKNOWN") || upper.includes("DISABLED") || upper.includes("NOT ALLOWED"))
  ) {
    return "ERR_SCRIPT";
  }
  return "ERR_OTHER";
}

function isValidSharedRateLimitUrl(rawUrl: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    return false;
  }
  if (parsed.pathname !== "/" && parsed.pathname !== "") {
    return false;
  }
  const isLocalDev =
    parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
    process.env.NODE_ENV !== "production" &&
    !process.env.VERCEL;
  return parsed.protocol === "https:" || isLocalDev;
}

function getSharedRateLimitConfig(): { url: string; token: string } | null {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (upstashUrl && upstashToken) {
    if (!isValidSharedRateLimitUrl(upstashUrl)) {
      logRateLimitFallback(
        "config",
        new SharedRateLimitError("invalid_config_url", { configSource: "UPSTASH_REDIS_REST" })
      );
      return null;
    }
    return { url: upstashUrl.replace(/\/+$/, ""), token: upstashToken };
  }
  const kvUrl = process.env.KV_REST_API_URL?.trim();
  const kvToken = process.env.KV_REST_API_TOKEN?.trim();
  if (kvUrl && kvToken) {
    if (!isValidSharedRateLimitUrl(kvUrl)) {
      logRateLimitFallback(
        "config",
        new SharedRateLimitError("invalid_config_url", { configSource: "KV_REST_API" })
      );
      return null;
    }
    return { url: kvUrl.replace(/\/+$/, ""), token: kvToken };
  }
  return null;
}

const REDIS_RATE_LIMIT_LUA = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
end
local pttl = redis.call("PTTL", KEYS[1])
if pttl < 0 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
  pttl = tonumber(ARGV[1])
end
return {current, pttl}
`.trim();

function mapFetchAbortError(err: unknown, signal: AbortSignal): unknown {
  if (signal.aborted || (err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError"))) {
    return new SharedRateLimitError("timeout");
  }
  return err;
}

async function runRateLimitPipelineFallback(
  config: { url: string; token: string },
  key: string,
  maxRequests: number,
  windowMs: number,
  bucket: string,
  signal: AbortSignal
): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  if (signal.aborted) {
    throw new SharedRateLimitError("timeout");
  }

  let resp: globalThis.Response;
  try {
    resp = await fetch(`${config.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["PTTL", key],
      ]),
      signal,
    });
  } catch (err) {
    throw mapFetchAbortError(err, signal);
  }

  if (!resp.ok) {
    throw new SharedRateLimitError("http_error", { httpStatus: resp.status });
  }

  let data: unknown;
  try {
    data = await resp.json();
  } catch (err) {
    const mapped = mapFetchAbortError(err, signal);
    if (mapped instanceof SharedRateLimitError && mapped.reason === "timeout") {
      throw mapped;
    }
    throw new SharedRateLimitError("invalid_json");
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const topErr = (data as { error?: unknown }).error;
    if (typeof topErr === "string" && topErr.length > 0) {
      throw new SharedRateLimitError("redis_command_error", {
        redisErrorClass: classifyRedisErrorMessage(topErr),
      });
    }
    throw new SharedRateLimitError("malformed_result_tuple");
  }

  if (!Array.isArray(data) || data.length < 2) {
    throw new SharedRateLimitError("malformed_result_tuple");
  }

  const incrItem = data[0] as { result?: unknown; error?: unknown } | null;
  const pttlItem = data[1] as { result?: unknown; error?: unknown } | null;
  if (!incrItem || typeof incrItem !== "object" || !pttlItem || typeof pttlItem !== "object") {
    throw new SharedRateLimitError("malformed_result_tuple");
  }
  if (typeof incrItem.error === "string" && incrItem.error.length > 0) {
    throw new SharedRateLimitError("redis_command_error", {
      redisErrorClass: classifyRedisErrorMessage(incrItem.error),
    });
  }
  if (typeof pttlItem.error === "string" && pttlItem.error.length > 0) {
    throw new SharedRateLimitError("redis_command_error", {
      redisErrorClass: classifyRedisErrorMessage(pttlItem.error),
    });
  }

  const count = Number(incrItem.result);
  let pttl = Number(pttlItem.result);
  if (!Number.isInteger(count) || count < 1 || !Number.isFinite(pttl)) {
    throw new SharedRateLimitError("non_numeric_result");
  }

  if (count === 1 || pttl < 0) {
    pttl = windowMs;
    if (signal.aborted) {
      logRateLimitFallback(bucket, new SharedRateLimitError("timeout"));
    } else {
      try {
        const expireResp = await fetch(config.url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(["PEXPIRE", key, String(windowMs)]),
          signal,
        });

        if (!expireResp.ok) {
          logRateLimitFallback(
            bucket,
            new SharedRateLimitError("pipeline_pexpire_failed", { httpStatus: expireResp.status })
          );
        } else {
          let expireData: unknown;
          let expireParsed = false;
          try {
            expireData = await expireResp.json();
            expireParsed = true;
          } catch (err) {
            const mapped = mapFetchAbortError(err, signal);
            if (mapped instanceof SharedRateLimitError && mapped.reason === "timeout") {
              logRateLimitFallback(bucket, mapped);
            } else {
              logRateLimitFallback(bucket, new SharedRateLimitError("invalid_json"));
            }
          }

          if (expireParsed) {
            if (!expireData || typeof expireData !== "object" || Array.isArray(expireData)) {
              logRateLimitFallback(bucket, new SharedRateLimitError("pipeline_pexpire_failed"));
            } else {
              const expireErr = (expireData as { error?: unknown }).error;
              const expireResult = (expireData as { result?: unknown }).result;
              if (typeof expireErr === "string" && expireErr.length > 0) {
                logRateLimitFallback(
                  bucket,
                  new SharedRateLimitError("pipeline_pexpire_failed", {
                    redisErrorClass: classifyRedisErrorMessage(expireErr),
                  })
                );
              } else if (expireResult !== 1 && expireResult !== 0) {
                logRateLimitFallback(bucket, new SharedRateLimitError("pipeline_pexpire_failed"));
              }
            }
          }
        }
      } catch (err) {
        const mapped = mapFetchAbortError(err, signal);
        if (mapped instanceof SharedRateLimitError && mapped.reason === "timeout") {
          logRateLimitFallback(bucket, mapped);
        } else {
          logRateLimitFallback(bucket, new SharedRateLimitError("pipeline_pexpire_failed"));
        }
      }
    }
  }

  const remaining = Math.max(0, maxRequests - count);
  const retryAfterSeconds = Math.max(1, Math.ceil(pttl / 1000));
  return {
    allowed: count <= maxRequests,
    remaining,
    retryAfterSeconds,
  };
}

async function checkSharedRateLimit(
  config: { url: string; token: string },
  key: string,
  maxRequests: number,
  windowMs: number,
  bucket: string = "shared"
): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const controller = new AbortController();
  const deadlineTimer = setTimeout(() => {
    controller.abort();
  }, SHARED_RATE_LIMIT_DEADLINE_MS);
  if (typeof deadlineTimer.unref === "function") {
    deadlineTimer.unref();
  }

  try {
    let resp: globalThis.Response;
    try {
      resp = await fetch(config.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(["EVAL", REDIS_RATE_LIMIT_LUA, 1, key, String(windowMs)]),
        signal: controller.signal,
      });
    } catch (err) {
      throw mapFetchAbortError(err, controller.signal);
    }

    if (!resp.ok) {
      throw new SharedRateLimitError("http_error", { httpStatus: resp.status });
    }

    let data: { result?: unknown; error?: unknown };
    try {
      data = (await resp.json()) as { result?: unknown; error?: unknown };
    } catch (err) {
      const mapped = mapFetchAbortError(err, controller.signal);
      if (mapped instanceof SharedRateLimitError && mapped.reason === "timeout") {
        throw mapped;
      }
      throw new SharedRateLimitError("invalid_json");
    }

    if (!data || typeof data !== "object") {
      throw new SharedRateLimitError("invalid_json");
    }
    if (typeof data.error === "string" && data.error.length > 0) {
      const redisErrorClass = classifyRedisErrorMessage(data.error);
      if (redisErrorClass === "ERR_SCRIPT") {
        const verdict = await runRateLimitPipelineFallback(
          config,
          key,
          maxRequests,
          windowMs,
          bucket,
          controller.signal
        );
        logRateLimitPipelineMode(bucket, redisErrorClass);
        return verdict;
      }
      throw new SharedRateLimitError("redis_command_error", { redisErrorClass });
    }
    if (!Array.isArray(data.result) || data.result.length < 2) {
      throw new SharedRateLimitError("malformed_result_tuple");
    }

    const count = Number(data.result[0]);
    const pttl = Number(data.result[1]);
    if (!Number.isInteger(count) || count < 1 || !Number.isFinite(pttl) || pttl < 0) {
      throw new SharedRateLimitError("non_numeric_result");
    }

    const remaining = Math.max(0, maxRequests - count);
    const retryAfterSeconds = Math.max(1, Math.ceil(pttl / 1000));
    return {
      allowed: count <= maxRequests,
      remaining,
      retryAfterSeconds,
    };
  } finally {
    clearTimeout(deadlineTimer);
  }
}

function checkInMemoryRateLimit(
  bucket: string,
  clientIp: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const store = rateLimitStores[bucket];
  let entry = store.get(clientIp);

  if (!entry || now > entry.resetAt) {
    if (store.size >= MAX_RATE_LIMIT_ENTRIES) {
      for (const [k, v] of store.entries()) {
        if (now > v.resetAt) store.delete(k);
      }
      if (store.size >= MAX_RATE_LIMIT_ENTRIES) {
        const oldestKey = store.keys().next().value;
        if (oldestKey) store.delete(oldestKey);
      }
    }
    entry = { count: 1, resetAt: now + windowMs };
    store.set(clientIp, entry);
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count++;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - entry.count),
    retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

function createRateLimiter(bucket: string, maxRequests: number, windowMs: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const rawIp = (req.ip || req.socket.remoteAddress || "127.0.0.1").toString();
    const clientIp = rawIp.replace(/[^a-zA-Z0-9.:_-]/g, "").slice(0, 64) || "unknown";
    const sharedConfig = getSharedRateLimitConfig();

    let verdict: { allowed: boolean; remaining: number; retryAfterSeconds: number };
    if (sharedConfig) {
      try {
        verdict = await checkSharedRateLimit(
          sharedConfig,
          `htg:rl:${bucket}:${clientIp}`,
          maxRequests,
          windowMs,
          bucket
        );
      } catch (err) {
        logRateLimitFallback(bucket, err);
        verdict = checkInMemoryRateLimit(bucket, clientIp, maxRequests, windowMs);
      }
    } else {
      verdict = checkInMemoryRateLimit(bucket, clientIp, maxRequests, windowMs);
    }

    res.setHeader("X-RateLimit-Limit", String(maxRequests));
    res.setHeader("X-RateLimit-Remaining", String(verdict.remaining));

    if (!verdict.allowed) {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Retry-After", String(verdict.retryAfterSeconds));
      return res.status(429).json({
        error: "Too many requests. Please wait before retrying or contact HyperTune Garage directly at +92 333 0177717.",
      });
    }

    next();
  };
}

// Clean up expired rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const store of Object.values(rateLimitStores)) {
    for (const [ip, entry] of store.entries()) {
      if (now > entry.resetAt) {
        store.delete(ip);
      }
    }
  }
}, 300000).unref();

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidEmailAddress(email: string): boolean {
  if (email.length < 5 || email.length > 120 || /[\u0000-\u001F\u007F\s<>()[\]\\,;:\"]/.test(email)) {
    return false;
  }
  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) {
    return false;
  }
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  if (local.length > 64 || domain.length > 253) {
    return false;
  }
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }
  if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) {
    return false;
  }
  const labels = domain.split(".");
  if (labels.length < 2) {
    return false;
  }
  const tld = labels[labels.length - 1];
  if (!/^[A-Za-z]{2,63}$/.test(tld)) {
    return false;
  }
  return labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label)
  );
}

const PRODUCTION_CANONICAL_ORIGIN = "https://hypertunegarage.pk";

function isProductionMode(): boolean {
  return process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
}

function getCanonicalBaseUrl(req: Request): string {
  if (isProductionMode()) {
    return PRODUCTION_CANONICAL_ORIGIN;
  }

  const rawHost = (req.headers.host || "").split(",")[0].trim().toLowerCase();
  const rawProto = (req.headers["x-forwarded-proto"] || req.protocol || "http").toString().split(",")[0].trim().toLowerCase();
  const proto = rawProto === "https" ? "https" : "http";

  if (/^(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(rawHost)) {
    return `${proto}://${rawHost}`;
  }
  if (rawHost === "hypertunegarage.pk") {
    return PRODUCTION_CANONICAL_ORIGIN;
  }

  return PRODUCTION_CANONICAL_ORIGIN;
}

function sanitizeSingleLine(raw: string, maxLen: number, allowedRegex: RegExp): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(allowedRegex, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen)
    .trim();
}

// Prevent search engine indexing of JSON API endpoints (defense in depth alongside robots.txt Disallow: /api/)
app.use("/api", (_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});

// API Health Check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    workshop: "HyperTune Garage Pakistan - Islamabad Flagship Hub (Rawalpindi Hub Coming Soon)",
    timestamp: new Date().toISOString(),
  });
});

const PAKISTAN_TIMEZONE = "Asia/Karachi";

const MONTH_NAME_TO_NUMBER: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function getPakistanDateParts(dateObj: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  ymd: string;
  weekday: number;
} {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: PAKISTAN_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(dateObj);

    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    if (Number.isInteger(year) && Number.isInteger(month) && Number.isInteger(day)) {
      const ymd = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
      return { year, month, day, ymd, weekday };
    }
  } catch {
    // Fallback to fixed UTC+5 (Pakistan Standard Time)
  }

  const pktDate = new Date(dateObj.getTime() + 5 * 60 * 60 * 1000);
  const year = pktDate.getUTCFullYear();
  const month = pktDate.getUTCMonth() + 1;
  const day = pktDate.getUTCDate();
  const ymd = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const weekday = pktDate.getUTCDay();
  return { year, month, day, ymd, weekday };
}

function isValidCalendarDate(y: number, mo: number, day: number): boolean {
  if (!Number.isInteger(y) || !Number.isInteger(mo) || !Number.isInteger(day)) return false;
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(y, mo - 1, day));
  return d.getUTCFullYear() === y && d.getUTCMonth() === mo - 1 && d.getUTCDate() === day;
}

function formatCalendarResult(y: number, mo: number, day: number) {
  const ymd = `${String(y).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const weekday = new Date(Date.UTC(y, mo - 1, day)).getUTCDay();
  return { kind: "date" as const, year: y, month: mo, day, ymd, weekday };
}

type ParsedAppointmentDate =
  | { kind: "flexible" }
  | { kind: "friday_keyword" }
  | { kind: "date"; year: number; month: number; day: number; ymd: string; weekday: number }
  | { kind: "invalid" };

function parseAppointmentDate(rawDate: string): ParsedAppointmentDate {
  const value = rawDate.trim();
  if (!value || value.toLowerCase() === "flexible") {
    return { kind: "flexible" };
  }
  if (/\bfri(?:day)?\b/i.test(value)) {
    return { kind: "friday_keyword" };
  }

  const isoMatch =
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:([T\s])(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:?\d{2})?)?$/i.exec(
      value
    );
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const mo = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (!isValidCalendarDate(y, mo, day)) {
      return { kind: "invalid" };
    }

    const hasTime = Boolean(isoMatch[4]);
    if (!hasTime) {
      return formatCalendarResult(y, mo, day);
    }

    const hh = Number(isoMatch[5]);
    const mm = Number(isoMatch[6]);
    const ss = isoMatch[7] !== undefined ? Number(isoMatch[7]) : 0;
    const ms = isoMatch[8] !== undefined ? Number(isoMatch[8].padEnd(3, "0")) : 0;
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59 || ss < 0 || ss > 59) {
      return { kind: "invalid" };
    }

    const tz = isoMatch[9];
    if (!tz) {
      return formatCalendarResult(y, mo, day);
    }

    let offsetMinutes = 0;
    if (tz.toUpperCase() !== "Z") {
      const sign = tz.startsWith("-") ? -1 : 1;
      const digits = tz.slice(1).replace(":", "");
      const offH = Number(digits.slice(0, 2));
      const offM = Number(digits.slice(2, 4));
      if (offH > 14 || offM > 59 || offH * 60 + offM > 14 * 60) {
        return { kind: "invalid" };
      }
      offsetMinutes = sign * (offH * 60 + offM);
    }

    const utcMs = Date.UTC(y, mo - 1, day, hh, mm, ss, ms) - offsetMinutes * 60000;
    const pkParts = getPakistanDateParts(new Date(utcMs));
    return { kind: "date", ...pkParts };
  }

  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(value);
  if (dmyMatch) {
    const a = Number(dmyMatch[1]);
    const b = Number(dmyMatch[2]);
    const y = Number(dmyMatch[3]);
    const [day, mo] = a <= 12 && b > 12 ? [b, a] : [a, b];
    if (!isValidCalendarDate(y, mo, day)) {
      return { kind: "invalid" };
    }
    return formatCalendarResult(y, mo, day);
  }

  const dayMonthYearMatch = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(value);
  if (dayMonthYearMatch) {
    const day = Number(dayMonthYearMatch[1]);
    const mo = MONTH_NAME_TO_NUMBER[dayMonthYearMatch[2].toLowerCase()];
    const y = Number(dayMonthYearMatch[3]);
    if (!mo || !isValidCalendarDate(y, mo, day)) {
      return { kind: "invalid" };
    }
    return formatCalendarResult(y, mo, day);
  }

  const monthDayYearMatch = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(value);
  if (monthDayYearMatch) {
    const mo = MONTH_NAME_TO_NUMBER[monthDayYearMatch[1].toLowerCase()];
    const day = Number(monthDayYearMatch[2]);
    const y = Number(monthDayYearMatch[3]);
    if (!mo || !isValidCalendarDate(y, mo, day)) {
      return { kind: "invalid" };
    }
    return formatCalendarResult(y, mo, day);
  }

  return { kind: "invalid" };
}

function isApiRequest(req: Request): boolean {
  const rawPath = (req.originalUrl || req.url || req.path || "").split("?")[0];
  return rawPath === "/api" || rawPath.startsWith("/api/");
}

// API Appointment Booking Handler (Validated, rate-limited, preserves WhatsApp workflow contract)
app.post("/api/booking", createRateLimiter("booking", 15, 60000), (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ success: false, error: "Invalid booking payload." });
    }

    const {
      name,
      phone,
      email,
      vehicleMake,
      vehicleModel,
      year,
      location,
      service,
      date,
      time,
      notes,
      priority,
      isUrgent,
      pickup,
      odometer,
      oilPreference,
      maintenanceRequirements,
    } = req.body;

    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ success: false, error: "Please provide a valid customer name." });
    }
    if (typeof phone !== "string" || phone.trim().length < 7) {
      return res.status(400).json({ success: false, error: "Please provide a valid contact phone number." });
    }

    const cleanName = sanitizeSingleLine(name, 100, /[^A-Za-z0-9 .,'-]/g);
    const cleanPhone = sanitizeSingleLine(phone, 25, /[^0-9+()\s-]/g);
    const phoneDigits = cleanPhone.replace(/\D/g, "");
    if (cleanName.length < 2 || !/[A-Za-z0-9]/.test(cleanName)) {
      return res.status(400).json({ success: false, error: "Please provide a valid customer name." });
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return res.status(400).json({ success: false, error: "Please provide a valid contact phone number." });
    }

    let cleanEmail = "";
    if (email !== undefined && email !== null && email !== "") {
      if (typeof email !== "string") {
        return res.status(400).json({ success: false, error: "Invalid email format." });
      }
      if (email.trim().length === 0) {
        return res.status(400).json({ success: false, error: "Email cannot be whitespace-only." });
      }
      const normalizedEmail = email.trim();
      if (!isValidEmailAddress(normalizedEmail)) {
        return res.status(400).json({ success: false, error: "Please provide a valid email address." });
      }
      cleanEmail = normalizedEmail;
    }

    const cleanMake = typeof vehicleMake === "string" ? sanitizeSingleLine(vehicleMake, 50, /[\u0000-\u001F\u007F]/g) : "";
    const cleanModel = typeof vehicleModel === "string" ? sanitizeSingleLine(vehicleModel, 50, /[\u0000-\u001F\u007F]/g) : "";
    const cleanYear = typeof year === "string" || typeof year === "number" ? sanitizeSingleLine(String(year), 10, /[^0-9]/g) : "";
    const vehicleFull = [cleanYear, cleanMake, cleanModel].filter(Boolean).join(" ") || "Standard Spec";
    const cleanLocation =
      typeof location === "string" && location.trim().length > 0
        ? sanitizeSingleLine(location, 120, /[\u0000-\u001F\u007F]/g)
        : "HyperTune Garage - Islamabad Flagship Hub";
    const cleanService =
      typeof service === "string" && service.trim().length > 0
        ? sanitizeSingleLine(service, 250, /[\u0000-\u001F\u007F]/g)
        : "Diagnostic Evaluation";
    let cleanDate = "Flexible";
    if (date !== undefined && date !== null && date !== "") {
      if (typeof date !== "string") {
        return res.status(400).json({ success: false, error: "Please provide a valid appointment date." });
      }
      if (/[\u0000-\u001F\u007F]/.test(date) || date.trim().length === 0 || date.trim().length > 40) {
        return res.status(400).json({ success: false, error: "Please provide a valid appointment date." });
      }
      const parsedDate = parseAppointmentDate(date);
      if (parsedDate.kind === "invalid") {
        return res.status(400).json({ success: false, error: "Please provide a valid appointment date." });
      }
      if (parsedDate.kind === "friday_keyword") {
        return res.status(400).json({
          success: false,
          error: "Bookings are unavailable on Fridays. Please select another appointment date.",
        });
      }
      if (parsedDate.kind === "date") {
        const todayPk = getPakistanDateParts();
        if (parsedDate.ymd < todayPk.ymd) {
          return res.status(400).json({
            success: false,
            error: "Appointment date cannot be in the past. Please select today or a future date.",
          });
        }
        if (parsedDate.weekday === 5) {
          return res.status(400).json({
            success: false,
            error: "Bookings are unavailable on Fridays. Please select another appointment date.",
          });
        }
        cleanDate = sanitizeSingleLine(date, 30, /[\u0000-\u001F\u007F]/g);
      }
    }
    const cleanTime =
      typeof time === "string" && time.trim().length > 0
        ? sanitizeSingleLine(time, 45, /[\u0000-\u001F\u007F]/g)
        : "Flexible";
    const cleanNotes = typeof notes === "string" ? sanitizeSingleLine(notes, 500, /[\u0000-\u001F\u007F]/g) : "";

    let cleanOdometer: number | undefined;
    if (odometer !== undefined && odometer !== null && odometer !== "") {
      if (typeof odometer === "number") {
        if (!Number.isInteger(odometer) || odometer < 0 || odometer > 2000000) {
          return res.status(400).json({
            success: false,
            error: "Please provide a valid whole-number odometer reading between 0 and 2,000,000 km.",
          });
        }
        cleanOdometer = odometer;
      } else if (typeof odometer === "string") {
        const trimmedOdo = odometer.trim();
        if (trimmedOdo.length > 0) {
          if (!/^\d+$/.test(trimmedOdo)) {
            return res.status(400).json({
              success: false,
              error: "Please provide a valid whole-number odometer reading between 0 and 2,000,000 km.",
            });
          }
          const parsedOdo = Number(trimmedOdo);
          if (!Number.isSafeInteger(parsedOdo) || parsedOdo < 0 || parsedOdo > 2000000) {
            return res.status(400).json({
              success: false,
              error: "Please provide a valid whole-number odometer reading between 0 and 2,000,000 km.",
            });
          }
          cleanOdometer = parsedOdo;
        }
      } else {
        return res.status(400).json({
          success: false,
          error: "Please provide a valid whole-number odometer reading between 0 and 2,000,000 km.",
        });
      }
    }

    let cleanOilPreference = "";
    if (oilPreference !== undefined && oilPreference !== null && oilPreference !== "") {
      if (typeof oilPreference !== "string") {
        return res.status(400).json({ success: false, error: "Invalid engine oil specification format." });
      }
      if (oilPreference.trim().length > 100) {
        return res.status(400).json({
          success: false,
          error: "Preferred engine oil or specification must be 100 characters or fewer.",
        });
      }
      cleanOilPreference = sanitizeSingleLine(oilPreference, 100, /[\u0000-\u001F\u007F<>]/g);
    }

    let cleanMaintenanceRequirements = "";
    if (maintenanceRequirements !== undefined && maintenanceRequirements !== null && maintenanceRequirements !== "") {
      if (typeof maintenanceRequirements !== "string") {
        return res.status(400).json({ success: false, error: "Invalid maintenance requirements format." });
      }
      if (maintenanceRequirements.trim().length > 300) {
        return res.status(400).json({
          success: false,
          error: "Additional maintenance requirements must be 300 characters or fewer.",
        });
      }
      cleanMaintenanceRequirements = sanitizeSingleLine(maintenanceRequirements, 300, /[\u0000-\u001F\u007F<>]/g);
    }

    if (isUrgent !== undefined && isUrgent !== null && typeof isUrgent !== "boolean") {
      return res.status(400).json({ success: false, error: "Invalid urgency flag." });
    }
    if (pickup !== undefined && pickup !== null && typeof pickup !== "boolean") {
      return res.status(400).json({ success: false, error: "Invalid transport request flag." });
    }

    let resolvedPriority: "STANDARD" | "URGENT" | "EXPRESS" | "URGENT / EXPRESS" = "STANDARD";
    if (priority !== undefined && priority !== null && priority !== "") {
      if (typeof priority !== "string" || priority.trim().length === 0) {
        return res.status(400).json({ success: false, error: "Invalid priority value." });
      }
      const normPriority = priority.trim().toUpperCase().replace(/\s+/g, " ");
      if (normPriority === "STANDARD") {
        resolvedPriority = "STANDARD";
      } else if (normPriority === "URGENT") {
        resolvedPriority = "URGENT";
      } else if (normPriority === "EXPRESS") {
        resolvedPriority = "EXPRESS";
      } else if (normPriority === "URGENT / EXPRESS" || normPriority === "URGENT/EXPRESS" || normPriority === "URGENT/EXPRESS PRIORITY") {
        resolvedPriority = "URGENT / EXPRESS";
      } else {
        return res.status(400).json({ success: false, error: "Invalid priority value. Allowed: STANDARD, URGENT, EXPRESS." });
      }
    } else if (isUrgent === true) {
      resolvedPriority = /\(\s*Night Express\s*\)/i.test(cleanTime) ? "URGENT / EXPRESS" : "URGENT";
    } else {
      const noteSegments = cleanNotes
        .split("|")
        .map((seg) => seg.trim().toUpperCase().replace(/\s+/g, " "))
        .filter(Boolean);

      if (noteSegments.some((seg) => seg === "URGENT/EXPRESS PRIORITY" || seg === "URGENT / EXPRESS" || seg === "URGENT/EXPRESS")) {
        resolvedPriority = "URGENT / EXPRESS";
      } else if (noteSegments.some((seg) => seg === "URGENT" || seg === "URGENT PRIORITY")) {
        resolvedPriority = "URGENT";
      } else if (
        noteSegments.some((seg) => seg === "EXPRESS" || seg === "EXPRESS PRIORITY") ||
        /\(\s*Night Express\s*\)/i.test(cleanTime)
      ) {
        resolvedPriority = "EXPRESS";
      }
    }

    const bookingRef = `HTG-${crypto.randomInt(100000, 1000000)}`;
    const msg = encodeURIComponent(
      `*NEW SERVICE APPOINTMENT - HYPERTUNE GARAGE*\n` +
      `*Ref #:* ${bookingRef}\n` +
      `*Customer:* ${cleanName} (${cleanPhone})\n` +
      `${cleanEmail ? `*Email:* ${cleanEmail}\n` : ""}` +
      `*Vehicle:* ${vehicleFull}\n` +
      `*Branch:* ${cleanLocation}\n` +
      `*Scheduled:* ${cleanDate} (${cleanTime})\n` +
      `*Services:* ${cleanService}\n` +
      `${pickup === true ? "*Transport Request:* Requested (subject to confirmation)\n" : ""}` +
      `${cleanOdometer !== undefined ? `*Odometer:* ${cleanOdometer.toLocaleString("en-US")} km\n` : ""}` +
      `${cleanOilPreference ? `*Preferred Oil/Spec:* ${cleanOilPreference}\n` : ""}` +
      `${cleanMaintenanceRequirements ? `*Maintenance Requirements:* ${cleanMaintenanceRequirements}\n` : ""}` +
      `${cleanNotes ? `*Notes:* ${cleanNotes}\n` : ""}` +
      `*Priority:* ${resolvedPriority}`
    );
    const whatsappUrl = `https://wa.me/923330177717?text=${msg}`;

    return res.json({
      success: true,
      bookingRef,
      whatsappUrl,
    });
  } catch (error: any) {
    console.error("Booking submission error:", error);
    return res.status(500).json({
      success: false,
      error: "Unable to process booking. Please reach us via WhatsApp at +92 333 0177717.",
    });
  }
});

app.all("/api/booking", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "POST");
  return res.status(405).json({
    success: false,
    error: "Method not allowed. Use POST.",
  });
});

// Controlled Server-Side IndexNow Submission Endpoint (Authenticated, Rate-Limited, Canonical Allowlist)
app.post("/api/indexnow", createRateLimiter("indexnow", 10, 60000), async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  try {
    const adminToken = process.env.INDEXNOW_ADMIN_TOKEN?.trim();
    if (!adminToken || !isIndexNowConfigured()) {
      return res.status(503).json({
        success: false,
        error: "IndexNow submission endpoint is not configured.",
      });
    }

    if (!timingSafeBearerMatch(req.headers.authorization, adminToken)) {
      res.setHeader("WWW-Authenticate", "Bearer");
      return res.status(401).json({
        success: false,
        error: "Unauthorized.",
      });
    }

    if (!isPlainObject(req.body)) {
      return res.status(400).json({
        success: false,
        error: "Invalid request payload. Expected JSON object with 'urls' array.",
      });
    }

    const validation = validateIndexNowUrls(req.body.urls);
    if (!validation.ok) {
      return res.status(400).json({
        success: false,
        error: validation.error,
        rejected: validation.rejected,
      });
    }

    const requestId = `inw-${crypto.randomUUID()}`;
    const result = await submitToIndexNow(validation.urls, { requestId });

    if (!result.ok) {
      if (result.retryAfterSeconds !== undefined) {
        res.setHeader("Retry-After", String(result.retryAfterSeconds));
      }
      return res.status(result.status).json({
        success: false,
        requestId,
        error: result.error,
        attempts: result.attempts,
        durationMs: result.durationMs,
      });
    }

    return res.status(result.status).json({
      success: true,
      requestId,
      submittedCount: result.submittedCount,
      urls: result.urls,
      upstreamStatus: result.upstreamStatus,
      attempts: result.attempts,
      durationMs: result.durationMs,
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        service: "indexnow",
        event: "indexnow_endpoint_error",
        errorType: error instanceof Error ? error.name : "UnknownError",
      })
    );
    return res.status(500).json({
      success: false,
      error: "Unable to process IndexNow submission.",
    });
  }
});

app.all("/api/indexnow", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "POST");
  return res.status(405).json({
    success: false,
    error: "Method not allowed. Use POST.",
  });
});

// Phase 9-I Step 1: Secure Google Business Profile OAuth Connection & Read-Only Accounts Access Test
function requireGbpAdminAuth(req: Request, res: Response): boolean {
  const adminToken = getGbpAdminToken();
  if (!adminToken) {
    res.setHeader("Cache-Control", "no-store");
    res.status(503).json({
      success: false,
      error: "GBP admin endpoints are not configured.",
    });
    return false;
  }

  if (!timingSafeBearerMatch(req.headers.authorization, adminToken)) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("WWW-Authenticate", "Bearer");
    res.status(401).json({
      success: false,
      error: "Unauthorized.",
    });
    return false;
  }

  return true;
}

function timingSafeTokenMatch(provided: string, expected: string): boolean {
  const hashA = crypto.createHash("sha256").update(provided, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isSameOriginUrl(headerValue: string, reqHost: string): boolean {
  try {
    const parsed = new URL(headerValue);
    if (parsed.host.toLowerCase() !== reqHost.toLowerCase()) {
      return false;
    }
    const isLocalHost = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    const isProd = Boolean(process.env.VERCEL || process.env.NODE_ENV === "production");
    if (isProd && !isLocalHost && parsed.protocol !== "https:") {
      return false;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function verifySameOriginForFormPost(req: Request): boolean {
  const fetchSite = (req.headers["sec-fetch-site"] || "").toString().toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }
  const reqHost = (req.headers.host || "").toString();
  if (!reqHost) {
    return false;
  }
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin.length > 0) {
    return isSameOriginUrl(origin, reqHost);
  }
  const referer = req.headers.referer;
  if (typeof referer === "string" && referer.length > 0) {
    return isSameOriginUrl(referer, reqHost);
  }
  return fetchSite === "same-origin";
}

const gbpAdminRateLimit = createRateLimiter("gbpAdmin", 20, 60000);
const gbpCallbackRateLimit = createRateLimiter("gbpCallback", 20, 60000);
const gbpPublicRateLimit = createRateLimiter("gbpPublic", 60, 60000);
const gbpCronRateLimit = createRateLimiter("gbpCron", 6, 60000);
const gbpFormUrlencoded = express.urlencoded({ extended: false, limit: "4kb" });

function requireCronAuth(req: Request, res: Response): boolean {
  const cronSecret = getCronSecret();
  if (!cronSecret) {
    res.setHeader("Cache-Control", "no-store");
    res.status(503).json({
      success: false,
      error: "Scheduled refresh endpoint is not configured.",
    });
    return false;
  }

  if (!timingSafeBearerMatch(req.headers.authorization, cronSecret)) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("WWW-Authenticate", "Bearer");
    res.status(401).json({
      success: false,
      error: "Unauthorized.",
    });
    return false;
  }

  return true;
}

app.get(
  ["/api/google-reviews/oauth/connect", "/api/google-reviews/oauth/connect/"],
  gbpCallbackRateLimit,
  (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "same-origin");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https://accounts.google.com; base-uri 'none'; frame-ancestors 'none'"
    );
    return res
      .status(200)
      .set({ "Content-Type": "text/html; charset=utf-8" })
      .send(renderOAuthConnectHtml());
  }
);

app.all(["/api/google-reviews/oauth/connect", "/api/google-reviews/oauth/connect/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(
  ["/api/google-reviews/oauth/start", "/api/google-reviews/oauth/start/"],
  gbpAdminRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireGbpAdminAuth(req, res)) return;

    try {
      const flow = await initiateGbpOAuthFlow();
      res.setHeader("Set-Cookie", flow.stateCookieHeader);
      return res.status(200).json({
        success: true,
        authorizationUrl: flow.authorizationUrl,
        redirectUri: flow.redirectUri,
        scope: flow.scope,
        expiresInSeconds: flow.expiresInSeconds,
      });
    } catch (error) {
      const status = error instanceof GbpIntegrationError ? error.status : 500;
      const code = error instanceof GbpIntegrationError ? error.code : "oauth_start_failed";
      logGbpEvent("error", "oauth_start_error", { code, status });
      return res.status(status).json({
        success: false,
        code,
        error: error instanceof GbpIntegrationError ? error.message : "Unable to start OAuth authorization.",
      });
    }
  }
);

app.post(
  ["/api/google-reviews/oauth/start", "/api/google-reviews/oauth/start/"],
  gbpAdminRateLimit,
  gbpFormUrlencoded,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https://accounts.google.com; base-uri 'none'; frame-ancestors 'none'"
    );

    const hasBearerHeader = typeof req.headers.authorization === "string" && req.headers.authorization.startsWith("Bearer ");
    if (!hasBearerHeader && !verifySameOriginForFormPost(req)) {
      return res
        .status(403)
        .set({ "Content-Type": "text/html; charset=utf-8" })
        .send(
          renderOAuthConnectHtml({
            errorMessage: "Cross-origin or untrusted authorization request rejected. Open the launcher page directly and retry.",
          })
        );
    }

    const adminToken = getGbpAdminToken();
    if (!adminToken) {
      return res
        .status(503)
        .set({ "Content-Type": "text/html; charset=utf-8" })
        .send(
          renderOAuthConnectHtml({
            errorMessage: "GBP admin endpoints are not configured on this server.",
          })
        );
    }

    let authorized = false;
    if (hasBearerHeader) {
      authorized = timingSafeBearerMatch(req.headers.authorization, adminToken);
    } else if (req.body && typeof req.body.adminToken === "string") {
      const provided = req.body.adminToken.trim();
      if (provided.length > 0 && provided.length <= 512) {
        authorized = timingSafeTokenMatch(provided, adminToken);
      }
    }

    if (!authorized) {
      return res
        .status(401)
        .set({ "Content-Type": "text/html; charset=utf-8" })
        .send(
          renderOAuthConnectHtml({
            errorMessage: "Invalid or missing admin token. Please try again.",
          })
        );
    }

    try {
      const flow = await initiateGbpOAuthFlow();
      res.setHeader("Set-Cookie", flow.stateCookieHeader);
      return res.redirect(303, flow.authorizationUrl);
    } catch (error) {
      const status = error instanceof GbpIntegrationError ? error.status : 500;
      const code = error instanceof GbpIntegrationError ? error.code : "oauth_start_failed";
      logGbpEvent("error", "oauth_start_error", { code, status });
      return res
        .status(status)
        .set({ "Content-Type": "text/html; charset=utf-8" })
        .send(
          renderOAuthConnectHtml({
            errorMessage:
              error instanceof GbpIntegrationError
                ? error.message
                : "Unable to start OAuth authorization.",
          })
        );
    }
  }
);

app.all(["/api/google-reviews/oauth/start", "/api/google-reviews/oauth/start/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET or POST." });
});

app.get(
  ["/api/google-reviews/oauth/callback", "/api/google-reviews/oauth/callback/"],
  gbpCallbackRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
    );

    try {
      const result = await handleGbpOAuthCallback({
        query: (req.query || {}) as Record<string, unknown>,
        cookieHeader: req.headers.cookie,
      });
      res.setHeader("Set-Cookie", result.clearCookieHeader);
      return res
        .status(result.status)
        .set({ "Content-Type": "text/html; charset=utf-8" })
        .send(result.html);
    } catch (error) {
      res.setHeader("Set-Cookie", buildClearStateCookieHeader());
      logGbpEvent("error", "oauth_callback_unexpected_error", {
        errorType: error instanceof Error ? error.name : "UnknownError",
      });
      return res
        .status(500)
        .set({ "Content-Type": "text/html; charset=utf-8" })
        .send(
          '<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="robots" content="noindex, nofollow" /><title>Authorization Error | HyperTune Garage</title></head><body><main><h1>Authorization Error</h1><p>An unexpected server error occurred. Please retry later.</p></main></body></html>'
        );
    }
  }
);

app.all(["/api/google-reviews/oauth/callback", "/api/google-reviews/oauth/callback/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(
  ["/api/google-reviews/admin/status", "/api/google-reviews/admin/status/"],
  gbpAdminRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireGbpAdminAuth(req, res)) return;

    const readiness = getGbpConfigReadiness();
    let connected = false;
    let connectedAt: string | null = null;
    let updatedAt: string | null = null;
    let scope: string | null = null;
    let storageError: string | null = null;

    if (readiness.upstashRedisConfigured && readiness.encryptionKeyConfigured) {
      try {
        const bundle = await loadEncryptedTokenBundle();
        if (bundle) {
          connected = true;
          connectedAt = bundle.connectedAt;
          updatedAt = bundle.updatedAt;
          scope = bundle.scope;
        }
      } catch (err) {
        storageError = err instanceof GbpIntegrationError ? err.code : "storage_error";
      }
    }

    return res.status(200).json({
      success: true,
      readiness,
      connected,
      connectedAt,
      updatedAt,
      scope,
      storageError,
    });
  }
);

app.all(["/api/google-reviews/admin/status", "/api/google-reviews/admin/status/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(
  ["/api/google-reviews/admin/accounts", "/api/google-reviews/admin/accounts/"],
  gbpAdminRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireGbpAdminAuth(req, res)) return;

    try {
      const result = await fetchAuthorizedAccountsForAdmin();
      logGbpEvent("info", "admin_accounts_test_passed", {
        accountCount: result.accounts.length,
      });
      return res.status(200).json({
        success: true,
        connectedAt: result.connectedAt,
        updatedAt: result.updatedAt,
        scope: result.scope,
        accountCount: result.accounts.length,
        accounts: result.accounts,
      });
    } catch (error) {
      const status = error instanceof GbpIntegrationError ? error.status : 500;
      const code = error instanceof GbpIntegrationError ? error.code : "admin_accounts_failed";
      logGbpEvent("warn", "admin_accounts_test_failed", { code, status });
      return res.status(status).json({
        success: false,
        code,
        error:
          error instanceof GbpIntegrationError
            ? error.message
            : "Unable to list authorized Google Business Profile accounts.",
      });
    }
  }
);

app.all(["/api/google-reviews/admin/accounts", "/api/google-reviews/admin/accounts/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(
  ["/api/google-reviews/admin/locations", "/api/google-reviews/admin/locations/"],
  gbpAdminRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireGbpAdminAuth(req, res)) return;

    try {
      const result = await fetchAuthorizedLocationsForAdmin();
      logGbpEvent("info", "admin_locations_retrieved", {
        locationCount: result.locationCount,
      });
      return res.status(200).json({
        success: true,
        retrievedAt: result.retrievedAt,
        locationCount: result.locationCount,
        locations: result.locations,
      });
    } catch (error) {
      const status = error instanceof GbpIntegrationError ? error.status : 500;
      const code = error instanceof GbpIntegrationError ? error.code : "admin_locations_failed";
      logGbpEvent("warn", "admin_locations_failed", { code, status });
      return res.status(status).json({
        success: false,
        code,
        error:
          error instanceof GbpIntegrationError
            ? error.message
            : "Unable to retrieve Google Business Profile locations.",
      });
    }
  }
);

app.all(["/api/google-reviews/admin/locations", "/api/google-reviews/admin/locations/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(
  ["/api/google-reviews/admin/reviews", "/api/google-reviews/admin/reviews/"],
  gbpAdminRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireGbpAdminAuth(req, res)) return;

    try {
      const result = await fetchAuthorizedReviewsForAdmin();
      logGbpEvent("info", "admin_reviews_retrieved", {
        retrievedCount: result.retrievedCount,
        totalSize: result.totalSize,
        complete: result.complete,
        cacheStatus: result.cache.status,
      });
      return res.status(200).json({
        success: true,
        retrievedAt: result.retrievedAt,
        location: result.location,
        summary: result.summary,
        totalSize: result.totalSize,
        retrievedCount: result.retrievedCount,
        complete: result.complete,
        reviews: result.reviews,
        cache: result.cache,
      });
    } catch (error) {
      const status = error instanceof GbpIntegrationError ? error.status : 500;
      const code = error instanceof GbpIntegrationError ? error.code : "admin_reviews_failed";
      logGbpEvent("warn", "admin_reviews_failed", { code, status });
      return res.status(status).json({
        success: false,
        code,
        error:
          error instanceof GbpIntegrationError
            ? error.message
            : "Unable to retrieve Google Business Profile reviews.",
      });
    }
  }
);

app.all(["/api/google-reviews/admin/reviews", "/api/google-reviews/admin/reviews/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(
  ["/api/google-reviews/cron/refresh", "/api/google-reviews/cron/refresh/"],
  gbpCronRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireCronAuth(req, res)) return;

    try {
      const result = await runScheduledReviewsRefresh();
      const statusCode = result.skipped || result.refreshed ? 200 : 502;
      return res.status(statusCode).json(result);
    } catch (error) {
      const status = error instanceof GbpIntegrationError ? error.status : 500;
      const code = error instanceof GbpIntegrationError ? error.code : "cron_reviews_refresh_failed";
      logGbpEvent("error", "cron_reviews_refresh_failed", { code, status });
      return res.status(status).json({
        success: false,
        refreshed: false,
        skipped: false,
        code,
        error: "Scheduled Google Business Profile reviews refresh failed.",
      });
    }
  }
);

app.all(["/api/google-reviews/cron/refresh", "/api/google-reviews/cron/refresh/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(
  ["/api/google-reviews/public", "/api/google-reviews/public/"],
  gbpPublicRateLimit,
  async (_req, res) => {
    try {
      const payload = await getPublicGoogleReviews();
      if (!payload.available) {
        res.setHeader("Cache-Control", "no-store");
      } else if (payload.cache.stale) {
        res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
      } else {
        res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
      }
      logGbpEvent("info", "public_reviews_served", {
        available: payload.available,
        status: payload.status,
        cacheStatus: payload.cache.status,
        retrievedCount: payload.retrievedCount,
      });
      return res.status(200).json(payload);
    } catch (error) {
      res.setHeader("Cache-Control", "no-store");
      const rawCode = error instanceof GbpIntegrationError ? error.code : "public_reviews_error";
      const publicCode =
        rawCode === "reviews_cache_invalid"
          ? "reviews_cache_invalid"
          : "reviews_cache_unavailable";
      logGbpEvent("warn", "public_reviews_failed", { code: rawCode });
      return res.status(503).json({
        success: false,
        available: false,
        status: "cache_error",
        code: publicCode,
        error: "Google reviews are temporarily unavailable due to a cache service error.",
      });
    }
  }
);

app.all(["/api/google-reviews/public", "/api/google-reviews/public/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

// ==================== SOCIAL VIDEO GALLERY API (PHASE 10) ====================
const galleryPublicRateLimit = createRateLimiter("galleryPublic", 120, 60000);
const galleryAdminRateLimit = createRateLimiter("galleryAdmin", 30, 60000);

function requireGalleryAdminAuth(req: Request, res: Response, isWrite: boolean): boolean {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const token = getGalleryAdminToken();
  if (!token) {
    res.status(503).json({
      success: false,
      code: "gallery_admin_not_configured",
      error: "Gallery admin authentication is not configured. Set GALLERY_ADMIN_TOKEN or GBP_ADMIN_TOKEN on the server.",
    });
    return false;
  }
  if (!timingSafeBearerMatch(req.headers.authorization, token)) {
    res.setHeader("WWW-Authenticate", "Bearer");
    res.status(401).json({ success: false, code: "unauthorized", error: "Unauthorized." });
    return false;
  }
  if (isWrite && req.headers.origin) {
    if (!isSameOriginUrl(String(req.headers.origin), String(req.headers.host || ""))) {
      res.status(403).json({ success: false, code: "origin_forbidden", error: "Cross-origin write request rejected." });
      return false;
    }
  }
  return true;
}

function sendGalleryError(res: Response, error: unknown, fallbackMessage: string) {
  res.setHeader("Cache-Control", "no-store");
  const status = error instanceof GalleryStoreError ? error.status : 500;
  const code = error instanceof GalleryStoreError ? error.code : "gallery_error";
  if (status >= 500) logGalleryEvent("error", "gallery_api_error", { code, status });
  return res.status(status).json({
    success: false,
    code,
    error: error instanceof GalleryStoreError ? error.message : fallbackMessage,
  });
}

app.get(["/api/gallery/public", "/api/gallery/public/"], galleryPublicRateLimit, async (req, res) => {
  try {
    const qLimit = typeof req.query.limit === "string" ? Number(req.query.limit) : undefined;
    const qCursor = typeof req.query.cursor === "string" ? req.query.cursor : undefined;
    const qCategory = typeof req.query.category === "string" ? req.query.category : undefined;
    const paginated = qLimit !== undefined || qCursor !== undefined || qCategory !== undefined;
    const data = paginated
      ? await getPublicGalleryPage({ category: qCategory, cursor: qCursor, limit: qLimit })
      : await getPublicGalleryVideos().then((d) => ({ ...d, total: d.items.length, hasMore: false, nextCursor: null }));
    res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to load gallery videos right now.");
  }
});

app.all(["/api/gallery/public", "/api/gallery/public/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.get(["/api/gallery/featured", "/api/gallery/featured/"], galleryPublicRateLimit, async (_req, res) => {
  try {
    const data = await getFeaturedGalleryVideos(6);
    res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to load featured videos right now.");
  }
});

app.all(["/api/gallery/featured", "/api/gallery/featured/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET");
  return res.status(405).json({ success: false, error: "Method not allowed. Use GET." });
});

app.post(["/api/gallery/admin/verify-url", "/api/gallery/admin/verify-url/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  const rawUrl = typeof req.body?.url === "string" ? req.body.url : "";
  const platform =
    req.body?.platform === "instagram" || req.body?.platform === "tiktok" || req.body?.platform === "facebook"
      ? req.body.platform
      : undefined;
  try {
    const checked = await verifySocialVideoUrlWithPlatform(rawUrl, platform);
    return res.status(checked.validation.valid ? 200 : 400).json({
      success: checked.validation.valid,
      ...checked,
    });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to verify video URL.");
  }
});

app.post(["/api/gallery/admin/categories/reorder", "/api/gallery/admin/categories/reorder/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    const categoryOrder = await reorderGalleryCategories(req.body?.categories);
    return res.status(200).json({ success: true, categoryOrder });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to reorder gallery categories.");
  }
});

app.post(["/api/gallery/admin/videos/reorder", "/api/gallery/admin/videos/reorder/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    const items = await reorderGalleryVideos(req.body?.ids, req.body?.category);
    return res.status(200).json({ success: true, items });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to reorder gallery videos.");
  }
});

app.get(["/api/gallery/admin/videos", "/api/gallery/admin/videos/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, false)) return;
  try {
    const data = await listAdminGalleryVideos();
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to load admin gallery videos.");
  }
});

app.post(["/api/gallery/admin/videos", "/api/gallery/admin/videos/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    const created = await createGalleryVideo(req.body || {});
    return res.status(201).json({ success: true, item: created });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to create gallery video.");
  }
});

app.put(["/api/gallery/admin/videos/:id", "/api/gallery/admin/videos/:id/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    const updated = await updateGalleryVideo(req.params.id, req.body || {});
    return res.status(200).json({ success: true, item: updated });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to update gallery video.");
  }
});

app.patch(["/api/gallery/admin/videos/:id", "/api/gallery/admin/videos/:id/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    const patchBody: Record<string, unknown> = {};
    if (typeof req.body?.active === "boolean") patchBody.active = req.body.active;
    if (typeof req.body?.featured === "boolean") patchBody.featured = req.body.featured;
    if (typeof req.body?.displayOrder === "number") patchBody.displayOrder = req.body.displayOrder;
    if (req.body?.thumbnailUrl === null || typeof req.body?.thumbnailUrl === "string") {
      patchBody.thumbnailUrl = req.body.thumbnailUrl;
    }
    if (typeof req.body?.usePlaceholderThumbnail === "boolean") {
      patchBody.usePlaceholderThumbnail = req.body.usePlaceholderThumbnail;
    }
    if (Array.isArray(req.body?.thumbnailCandidates)) {
      patchBody.thumbnailCandidates = req.body.thumbnailCandidates;
    }
    if (Object.keys(patchBody).length === 0) {
      return res.status(400).json({ success: false, code: "empty_patch", error: "No valid fields provided." });
    }
    const updated = await updateGalleryVideo(req.params.id, patchBody);
    return res.status(200).json({ success: true, item: updated });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to update gallery video status.");
  }
});

app.post(["/api/gallery/admin/videos/:id/refresh-thumbnail", "/api/gallery/admin/videos/:id/refresh-thumbnail/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    const updated = await refreshGalleryVideoThumbnail(req.params.id);
    return res.status(200).json({ success: true, item: updated });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to refresh video thumbnail.");
  }
});

app.post(["/api/gallery/admin/refresh-expiring-thumbnails", "/api/gallery/admin/refresh-expiring-thumbnails/"], galleryAdminRateLimit, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    const windowHours = typeof req.body?.windowHours === "number" ? req.body.windowHours : undefined;
    const maxRecords = typeof req.body?.maxRecords === "number" ? req.body.maxRecords : undefined;
    const summary = await refreshExpiringGalleryThumbnails({ windowHours, maxRecords });
    return res.status(200).json({ success: true, ...summary });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to refresh expiring video thumbnails.");
  }
});

app.all(
  [
    "/api/gallery/admin/upload-thumbnail",
    "/api/gallery/admin/upload-thumbnail/",
    "/api/gallery/admin/extract-frames",
    "/api/gallery/admin/extract-frames/",
  ],
  galleryAdminRateLimit,
  (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireGalleryAdminAuth(req, res, true)) return;
    return res.status(410).json({
      success: false,
      code: "endpoint_disabled",
      error: "Local-disk thumbnail upload and frame extraction are disabled on stateless deployments. Use automatic provider thumbnail refresh instead.",
    });
  }
);

app.get("/api/gallery/thumbnails/:filename", (req, res) => {
  const filePath = getThumbnailFilePath(req.params.filename);
  if (!filePath) return res.status(404).end();
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  return res.sendFile(filePath);
});

app.delete(["/api/gallery/admin/videos/:id", "/api/gallery/admin/videos/:id/"], galleryAdminRateLimit, async (req, res) => {
  if (!requireGalleryAdminAuth(req, res, true)) return;
  try {
    await deleteGalleryVideo(req.params.id);
    return res.status(200).json({ success: true });
  } catch (error) {
    return sendGalleryError(res, error, "Unable to delete gallery video.");
  }
});

app.get(["/admin/gallery", "/admin/gallery/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' https: data:; frame-src https://www.instagram.com https://instagram.com https://www.tiktok.com https://www.facebook.com https://web.facebook.com; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"
  );
  return res.status(200).set({ "Content-Type": "text/html; charset=utf-8" }).send(renderAdminGalleryHtml());
});

app.use("/admin", (_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.post(
  ["/api/google-reviews/admin/disconnect", "/api/google-reviews/admin/disconnect/"],
  gbpAdminRateLimit,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!requireGbpAdminAuth(req, res)) return;

    try {
      const { tokenRemoved, upstreamRevoked } = await disconnectGbpConnection();
      logGbpEvent("info", "admin_disconnected", { deleted: tokenRemoved, upstreamRevoked });
      return res.status(200).json({
        success: true,
        disconnected: true,
        tokenRemoved,
        upstreamRevoked,
      });
    } catch (error) {
      const status = error instanceof GbpIntegrationError ? error.status : 503;
      const code = error instanceof GbpIntegrationError ? error.code : "disconnect_failed";
      return res.status(status).json({
        success: false,
        code,
        error:
          error instanceof GbpIntegrationError
            ? error.message
            : "Unable to remove stored OAuth credentials.",
      });
    }
  }
);

app.all(["/api/google-reviews/admin/disconnect", "/api/google-reviews/admin/disconnect/"], (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "POST");
  return res.status(405).json({ success: false, error: "Method not allowed. Use POST." });
});

// XML Sitemap Endpoint for Google Search Console & Webmasters
app.get(["/sitemap.xml", "/sitemap.xml/"], (_req, res) => {
  const distSitemapPath = path.resolve(process.cwd(), "dist", "sitemap.xml");
  let xmlContent: string;

  if (fs.existsSync(distSitemapPath)) {
    xmlContent = fs.readFileSync(distSitemapPath, "utf-8");
  } else {
    xmlContent = generateSitemapXml(CANONICAL_SITEMAP_BASE_URL);
  }

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600, must-revalidate");
  res.status(200).send(xmlContent);
});

// LLMs.txt Endpoint for Agentic Browsing & AI Crawlers
app.get(["/llms.txt", "/.well-known/llms.txt"], (req, res) => {
  const baseUrl = getCanonicalBaseUrl(req);
  const llmsFilePath = path.resolve(process.cwd(), "public/llms.txt");

  if (fs.existsSync(llmsFilePath)) {
    const fileContent = fs.readFileSync(llmsFilePath, "utf-8");
    const llmsContent = fileContent.replace(/https:\/\/hypertunegarage\.pk/g, baseUrl);
    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    return res.status(200).send(llmsContent);
  }

  const llmsContent = `# HyperTune Garage - Automotive Detailing, PPF, Tuning & Maintenance

> HyperTune Garage is an independent automotive workshop, computerized diagnostics center, Paint Protection Film (PPF) studio, and multi-brand car care facility located in Islamabad (serving Islamabad and Rawalpindi, with vehicle transport assistance subject to confirmation on booking).

## Primary Pages

- [Home Page](${baseUrl}/): Overview of HyperTune Garage Islamabad workshop, specialized services, instant cost estimator, customer testimonials, and online booking system.
- [About Us](${baseUrl}/about/): Learn about HyperTune Garage, experienced technicians, indoor PPF studio bay, and multi-brand diagnostic platforms.
- [Services Directory](${baseUrl}/services/): Comprehensive catalog of all 12 automotive services for German, European, Japanese, Korean, Chinese, and hybrid vehicles.
- [Car Brand Specialists](${baseUrl}/brands/): Dedicated repair and servicing hubs for 28 automotive brands.
- [Workshop Locations](${baseUrl}/locations/): Physical studio address, GPS directions, operational hours, and contact details for our Islamabad Flagship Hub and Rawalpindi service coverage.
- [Transformation Gallery](${baseUrl}/gallery/): Showcase of Paint Protection Film installations, ceramic coatings, engine overhauls, and body kit modifications.
- [Customer Testimonials](${baseUrl}/testimonials/): Selected customer testimonials, owner responses, and workshop feedback.
- [Frequently Asked Questions (FAQ)](${baseUrl}/faq/): Technical answers regarding PPF care, warranty terms, diagnostics, and maintenance pricing.
- [Contact Us](${baseUrl}/contact/): Inquire, request personalized price quotes, or contact our Islamabad workshop via phone, WhatsApp, or online form.
- [Book Service Appointment](${baseUrl}/book-appointment/): Reserve diagnostic scans, PPF installations, periodic maintenance, or mechanical repair slots online.
- [Automotive Guides & Blog](${baseUrl}/blog/): Technical car care guides, fault troubleshooting, and maintenance insights tailored for Pakistan's climate.
- [Warranty & Service Terms](${baseUrl}/warranty-specs/): Service-specific terms including 12-Month Written Parts Warranty details for Engine Services, Transmission & Drivetrain, Brake/Suspension/Steering, and Car AC Repair.
- [XML Sitemap](${baseUrl}/sitemap.xml): Complete machine-readable XML sitemap for web crawlers.

## Specialized Automotive Services

- [Paint Protection Film (PPF)](${baseUrl}/services/paint-protection-film-ppf/): Optical TPU paint protection film with computerized blade-free CAD plotter cut patterns inside our indoor PPF studio bay.
- [Car Detailing & Ceramic Coating](${baseUrl}/services/car-detailing/): Multi-stage paint correction, hydrophobic ceramic coating, and interior deep cleaning.
- [Engine Repair & Overhaul](${baseUrl}/services/engine-services/): Precision engine rebuilding, cylinder head work, timing belt/chain replacement, and turbocharger servicing.
- [Car Diagnostics & Pre-Purchase Inspection](${baseUrl}/services/inspection-diagnostics/): Multi-brand computerized diagnostic scanners and structured pre-purchase inspections.
- [Periodic Maintenance & Lube Service](${baseUrl}/services/maintenance-servicing/): Scheduled maintenance covering engine oil (market-available brands arranged on request per compatibility and availability), oil/air/cabin/fuel filters, spark plugs, and fluid/safety checks (Basic Maintenance from PKR 1,000; Oil Change & Periodic Maintenance PKR 6,000–18,000; overall range PKR 1,000–20,000).
- [Brakes, Suspension & Alignment](${baseUrl}/services/brake-suspension-steering/): Brake servicing, air/coil suspension overhaul, steering rack repair, and computerized wheel alignment.
- [Transmission & Gearbox Services](${baseUrl}/services/transmission-drivetrain/): Dual-clutch (DSG/DCT), CVT, and automatic torque-converter gearbox diagnostics, mechatronic repair, and fluid servicing.
- [Vehicle Wrap & Color Change](${baseUrl}/services/vehicle-wrap/): Cast vinyl color-change wraps, stealth satin/gloss finishes, roof wraps, and chrome-delete styling.
- [Denting, Painting & Body Repair](${baseUrl}/services/body-repair-paint/): Exterior dent repair, bodywork, panel preparation, color matching, and clear-coat refinishing.
- [Body Modification & Custom Body Kits](${baseUrl}/services/body-modification/): Custom body kit installation, splitters, diffusers, spoilers, and styling fabrication.
- [Car AC Repair & Auto Electrical](${baseUrl}/services/car-ac-repair/): Climate control servicing, R134a/R1234yf refrigerant recharge, cooling coil leak detection, and auto-electrical diagnostics.
- [Cooling, Fuel & Exhaust Systems](${baseUrl}/services/cooling-fuel-exhaust/): Radiator flushing and OAT coolant service, fuel injector cleaning, catalytic converter care, and exhaust repair.

## Workshop Branches & Contact Info

- [Islamabad Flagship Hub](${baseUrl}/locations/islamabad-workshop/): Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan. Phone: +92 333 0177717 (Open & Operating).
- [Rawalpindi Coverage Hub](${baseUrl}/locations/rawalpindi-workshop/): Rawalpindi Hub — Coming Soon. Currently serving Rawalpindi customers through our Islamabad Flagship Hub with transport support subject to confirmation on booking.
`;

  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.status(200).send(llmsContent);
});

// LLMs-full.txt Endpoint
app.get(["/llms-full.txt", "/.well-known/llms-full.txt"], (req, res) => {
  const baseUrl = getCanonicalBaseUrl(req);
  const llmsFullFilePath = path.resolve(process.cwd(), "public/llms-full.txt");

  if (fs.existsSync(llmsFullFilePath)) {
    const fileContent = fs.readFileSync(llmsFullFilePath, "utf-8");
    const llmsFullContent = fileContent.replace(/https:\/\/hypertunegarage\.pk/g, baseUrl);
    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    return res.status(200).send(llmsFullContent);
  }

  const llmsFullContent = `# HyperTune Garage - Full Automotive Technical Knowledge Base & Service Specifications

> HyperTune Garage is an independent automotive workshop, computerized diagnostics center, Paint Protection Film (PPF) studio, and multi-brand car care facility located in Islamabad (serving Islamabad and Rawalpindi, with vehicle transport assistance subject to confirmation on booking while our Rawalpindi branch is under development).

## Business Profile & Metadata

- **Name:** HyperTune Garage
- **Industry:** Automotive Repair, Car Detailing, Paint Protection Film (PPF), Multi-Brand Vehicle Diagnostics, Body Modification
- **Hotline / Phone:** +92 333 0177717 (WhatsApp & Call)
- **Email:** info@hypertunegarage.pk
- **Operating Hours:** Saturday - Thursday: 10:00 AM - 10:00 PM (Friday Closed - applies to Islamabad Flagship Hub)
- **Locations:**
  - **Islamabad Flagship Hub (Open & Operating):** Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan — ${baseUrl}/locations/islamabad-workshop/
  - **Rawalpindi Hub (Coming Soon):** Currently serving Rawalpindi customers through our Islamabad Flagship Hub with transport assistance subject to confirmation on booking — ${baseUrl}/locations/rawalpindi-workshop/
- **Primary Website:** ${baseUrl}/
`;

  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.status(200).send(llmsFullContent);
});

// Robots.txt Endpoint (Synchronized directly with public/robots.txt policy)
app.get(["/robots.txt", "/robots.txt/"], (_req, res) => {
  const robotsFilePath = path.resolve(process.cwd(), "public/robots.txt");
  if (fs.existsSync(robotsFilePath)) {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.sendFile(robotsFilePath);
  }

  const robotsContent = `# HyperTune Garage robots.txt
# https://hypertunegarage.pk

# Default Crawler Rules
User-agent: *
Allow: /
Disallow: /api/

# Major Search Engine Crawlers
User-agent: Googlebot
Allow: /
Disallow: /api/

User-agent: Bingbot
Allow: /
Disallow: /api/

# AI Conversational Search Crawlers (Search Discovery Allowed)
User-agent: OAI-SearchBot
Allow: /
Disallow: /api/

User-agent: ClaudeBot
Allow: /
Disallow: /api/

User-agent: PerplexityBot
Allow: /
Disallow: /api/

# AI Model Training & Grounding Crawlers (Allowed)
User-agent: GPTBot
Allow: /
Disallow: /api/

User-agent: Google-Extended
Allow: /
Disallow: /api/

# Sitemap Location
Sitemap: https://hypertunegarage.pk/sitemap.xml
`;

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(robotsContent);
});

const LEGACY_REDIRECTS: Record<string, string> = {
  "/index.php": "/",
  "/booking": "/book-appointment/",
  "/booking/": "/book-appointment/",
  "/about-us": "/about/",
  "/about-us/": "/about/",
  "/reviews": "/testimonials/",
  "/reviews/": "/testimonials/",
  "/faqs": "/faq/",
  "/faqs/": "/faq/",
  "/contact-us": "/contact/",
  "/contact-us/": "/contact/",
  "/privacy": "/privacy-policy/",
  "/privacy/": "/privacy-policy/",
  "/terms": "/terms-conditions/",
  "/terms/": "/terms-conditions/",
  "/warranty": "/warranty-specs/",
  "/warranty/": "/warranty-specs/",
  "/site-map": "/sitemap/",
  "/site-map/": "/sitemap/",
  "/services/electrical-electronics": "/services/car-ac-repair/",
  "/services/electrical-electronics/": "/services/car-ac-repair/",
  "/services/car-ac-electrical": "/services/car-ac-repair/",
  "/services/car-ac-electrical/": "/services/car-ac-repair/",
  "/services/detailing-ceramic-coating": "/services/car-detailing/",
  "/services/detailing-ceramic-coating/": "/services/car-detailing/",
  "/services/periodic-maintenance": "/services/maintenance-servicing/",
  "/services/periodic-maintenance/": "/services/maintenance-servicing/",
};

function resolveServerRedirect(rawUrl: string, baseUrl: string): string | null {
  const qIdx = rawUrl.indexOf("?");
  const rawPath = (qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx)) || "/";
  const query = qIdx === -1 ? "" : rawUrl.slice(qIdx);

  // Collapse consecutive slashes safely into a single same-origin leading slash (never protocol-relative //host)
  const collapsedPath = rawPath.replace(/\/{2,}/g, "/") || "/";
  const safePath = collapsedPath.startsWith("/") ? collapsedPath : `/${collapsedPath}`;

  if (safePath.startsWith("/api/") || safePath === "/api") {
    return null;
  }

  const legacyTarget = LEGACY_REDIRECTS[safePath.toLowerCase()];
  if (legacyTarget) {
    return `${legacyTarget}${query}`;
  }

  if (safePath.includes(".")) {
    return null;
  }

  const normalizedTarget =
    safePath !== "/" && !safePath.endsWith("/") ? `${safePath}/` : safePath;
  if (rawPath !== normalizedTarget) {
    const targetMeta = getRouteMetadataAndSchema(normalizedTarget, baseUrl);
    if (!targetMeta.isNotFound) {
      return `${normalizedTarget}${query}`;
    }
  }

  return null;
}

// Helper function to inject rich SSR metadata & pre-rendered HTML into response for Googlebot & Crawlers
function injectSSRMeta(htmlTemplate: string, reqUrl: string, baseUrl: string): string {
  return injectSSRHtml(htmlTemplate, reqUrl, baseUrl);
}

async function startServer() {
  // Vite middleware in local development mode only (never on Vercel or NODE_ENV=production)
  if (!isProductionMode()) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    });

    app.use("/articles", (_req, res, next) => {
      res.setHeader("X-Robots-Tag", "noindex, follow");
      next();
    });

    app.use(vite.middlewares);

    // Custom HTML routing with SSR meta injection for all non-asset paths
    app.use("*", async (req, res, next) => {
      if (req.method !== "GET") return next();

      const url = req.originalUrl;
      const baseUrl = getCanonicalBaseUrl(req);

      // 301 Permanent Redirects: legacy routes & slash normalization (1 hop)
      const redirectTarget = resolveServerRedirect(url, baseUrl);
      if (redirectTarget) {
        return res.redirect(301, redirectTarget);
      }

      try {
        let template = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        const meta = getRouteMetadataAndSchema(url, baseUrl);
        const finalHtml = injectSSRMeta(template, url, baseUrl);
        const statusCode = meta.isNotFound ? 404 : 200;
        res.status(statusCode).set({ "Content-Type": "text/html; charset=utf-8" }).end(finalHtml);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve Static Assets with High-Performance Cache-Control
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: "1y",
        immutable: true,
        etag: true,
        lastModified: true,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}articles${path.sep}`) && filePath.endsWith(".html")) {
            res.setHeader("X-Robots-Tag", "noindex, follow");
            res.setHeader("Cache-Control", "public, max-age=3600");
          } else if (filePath.endsWith("index.html") || filePath.endsWith(".txt") || filePath.endsWith(".xml")) {
            res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          } else if (filePath.match(/\.(webp|jpg|jpeg|png|svg|ico|webmanifest)$/)) {
            res.setHeader("Cache-Control", "public, max-age=2592000, stale-while-revalidate=86400");
          } else if (filePath.match(/\.(js|css|woff2|woff)$/)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        },
      })
    );

    // Production SPA handler with SSR Meta Injection for Googlebot & SEO Crawlers
    app.get("*", (req, res) => {
      const url = req.originalUrl;
      const baseUrl = getCanonicalBaseUrl(req);

      // 301 Permanent Redirects: legacy routes & slash normalization (1 hop)
      const parsedPath = (url.split("?")[0] || "/").replace(/\/{2,}/g, "/");
      const redirectTarget = resolveServerRedirect(url, baseUrl);
      if (redirectTarget) {
        return res.redirect(301, redirectTarget);
      }

      const ssrTemplatePath = path.join(process.cwd(), ".server", "ssr-template.html");
      const indexPath = path.join(distPath, "index.html");
      const notFoundHtmlPath = path.join(distPath, "404.html");
      const meta = getRouteMetadataAndSchema(url, baseUrl);

      const sendSafeFallback = (reason: string) => {
        console.error(`[SSR] ${reason} (path=${parsedPath})`);
        if (meta.isNotFound) {
          if (fs.existsSync(notFoundHtmlPath)) {
            return res.status(404).set({ "Content-Type": "text/html; charset=utf-8" }).sendFile(notFoundHtmlPath);
          }
          return res
            .status(404)
            .set({ "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" })
            .end(
              '<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="robots" content="noindex, follow" /><title>404 - Page Not Found | HyperTune Garage</title></head><body><main><h1>404 - Page Not Found</h1><p>The requested page could not be found.</p><p><a href="/">Return to Homepage</a></p></main></body></html>'
            );
        }

        const cleanSubPath = parsedPath.replace(/^\/+|\/+$/g, "");
        const prerenderedPath = cleanSubPath ? path.join(distPath, cleanSubPath, "index.html") : indexPath;
        if (fs.existsSync(prerenderedPath)) {
          return res.status(200).set({ "Content-Type": "text/html; charset=utf-8" }).sendFile(prerenderedPath);
        }

        return res
          .status(503)
          .set({ "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" })
          .end(
            '<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="robots" content="noindex, nofollow" /><title>503 - Service Temporarily Unavailable | HyperTune Garage</title></head><body><main><h1>Service Temporarily Unavailable</h1><p>Please try again shortly or visit the <a href="/">homepage</a>.</p></main></body></html>'
          );
      };

      try {
        let rawTemplate: string | null = null;
        if (fs.existsSync(ssrTemplatePath)) {
          rawTemplate = fs.readFileSync(ssrTemplatePath, "utf-8");
        } else if (fs.existsSync(indexPath)) {
          const candidateHtml = fs.readFileSync(indexPath, "utf-8");
          if (/<div id=["']root["']>\s*<\/div>/i.test(candidateHtml)) {
            rawTemplate = candidateHtml;
          }
        }

        if (!rawTemplate) {
          return sendSafeFallback("Isolated SSR template .server/ssr-template.html missing and dist/index.html is populated");
        }

        const finalHtml = injectSSRMeta(rawTemplate, url, baseUrl);
        const statusCode = meta.isNotFound ? 404 : 200;
        res.status(statusCode).set({ "Content-Type": "text/html; charset=utf-8" }).end(finalHtml);
      } catch (e: any) {
        return sendSafeFallback(`SSR injection failed: ${e?.message || "Unknown error"}`);
      }
    });
  }

  // Structured 4-argument Express error-handling middleware (registered after all routes)
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      return next(err);
    }

    const errObj = (typeof err === "object" && err !== null ? err : {}) as {
      type?: unknown;
      status?: unknown;
      statusCode?: unknown;
    };
    const rawStatus =
      typeof errObj.status === "number"
        ? errObj.status
        : typeof errObj.statusCode === "number"
          ? errObj.statusCode
          : undefined;
    const errType = typeof errObj.type === "string" ? errObj.type : "";
    const apiRequest = isApiRequest(req);

    if (apiRequest) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }

    if (errType === "entity.parse.failed" || (err instanceof SyntaxError && rawStatus === 400 && "body" in errObj)) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(400).json({
        success: false,
        error: "Invalid JSON request body.",
      });
    }

    if (errType === "entity.too.large" || rawStatus === 413) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(413).json({
        success: false,
        error: "Request payload exceeds the 256 KB limit.",
      });
    }

    if (apiRequest) {
      res.setHeader("Cache-Control", "no-store");
      const status = rawStatus && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
      if (status >= 500) {
        console.error(
          JSON.stringify({
            timestamp: new Date().toISOString(),
            service: "api",
            event: "unhandled_api_error",
            path: (req.originalUrl || req.url || "").split("?")[0],
            errorType: err instanceof Error ? err.name : "UnknownError",
          })
        );
      }
      return res.status(status).json({
        success: false,
        error: status >= 500 ? "Internal server error." : "Invalid request.",
      });
    }

    const status = rawStatus && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
    if (status >= 500) {
      console.error(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          service: "ssr",
          event: "unhandled_server_error",
          errorType: err instanceof Error ? err.name : "UnknownError",
        })
      );
    }
    res.setHeader("Cache-Control", "no-store");
    if (req.accepts("html")) {
      return res
        .status(status)
        .set({ "Content-Type": "text/html; charset=utf-8" })
        .end(
          '<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="robots" content="noindex, nofollow" /><title>Server Error | HyperTune Garage</title></head><body><main><h1>Unable to process request</h1><p>Please try again shortly or visit the <a href="/">homepage</a>.</p></main></body></html>'
        );
    }
    return res.status(status).json({
      success: false,
      error: status >= 500 ? "Internal server error." : "Invalid request.",
    });
  });

  if (!process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`HyperTune Garage server running on http://0.0.0.0:${PORT}`);
    });
  }
}

startServer();

export default app;
