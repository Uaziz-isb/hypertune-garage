import crypto from "crypto";

export const GBP_STATE_KEY_PREFIX = "htg:gbp:oauth:state:";
export const GBP_TOKEN_KEY = "htg:gbp:token";
export const GBP_REVIEWS_CACHE_KEY_PREFIX = "htg:gbp:reviews:v1:";
export const GBP_REVIEWS_LOCK_KEY = "htg:gbp:reviews:refresh:lock";
export const GBP_STATE_TTL_SECONDS = 600;
export const GBP_REVIEWS_FRESH_TTL_SECONDS = 72 * 60 * 60; // 72 hours (aligned to 3x/week Mon/Wed/Sat PKT refresh)
export const GBP_REVIEWS_STALE_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const REDIS_TIMEOUT_MS = 4000;
const TOKEN_ENVELOPE_AAD = Buffer.from("htg-gbp-token-v1", "utf8");
const REVIEWS_CACHE_ID_REGEX = /^[A-Za-z0-9_-]{1,64}$/;

export class GbpIntegrationError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number = 500, code: string = "gbp_error") {
    super(message);
    this.name = "GbpIntegrationError";
    this.status = status;
    this.code = code;
  }
}

export interface GbpOAuthStateRecord {
  nonceHash: string;
  codeVerifier: string;
  createdAt: number;
  expiresAt: number;
}

export interface GbpTokenBundle {
  refreshToken: string;
  scope: string;
  tokenType: string;
  connectedAt: string;
  updatedAt: string;
  keyVersion: 1;
}

interface EncryptedEnvelope {
  v: 1;
  alg: "A256GCM";
  iv: string;
  tag: string;
  ciphertext: string;
}

interface UpstashConfig {
  url: string;
  token: string;
}

const CONSUME_STATE_IF_NONCE_LUA = `
local val = redis.call("GET", KEYS[1])
if not val then
  return {"MISSING", ""}
end
local storedHash = string.sub(val, 1, 64)
local sep = string.sub(val, 65, 65)
if sep ~= "\\n" then
  return {"INVALID", ""}
end
if storedHash ~= ARGV[1] then
  return {"MISMATCH", ""}
end
redis.call("DEL", KEYS[1])
return {"OK", string.sub(val, 66)}
`;

export type ConsumeOAuthStateResult =
  | { status: "ok"; record: GbpOAuthStateRecord }
  | { status: "missing" }
  | { status: "mismatch" }
  | { status: "invalid" };

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function timingSafeEqualHex(hexA: string, hexB: string): boolean {
  if (typeof hexA !== "string" || typeof hexB !== "string") {
    return false;
  }
  if (!/^[0-9a-fA-F]+$/.test(hexA) || !/^[0-9a-fA-F]+$/.test(hexB)) {
    return false;
  }
  if (hexA.length !== hexB.length) {
    return false;
  }
  const bufA = Buffer.from(hexA, "hex");
  const bufB = Buffer.from(hexB, "hex");
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export function redactSensitive(text: string, secrets: Array<string | undefined | null>): string {
  let clean = text || "";
  for (const secret of secrets) {
    if (!secret || secret.length < 4) continue;
    clean = clean.split(secret).join("[REDACTED]");
    const encoded = encodeURIComponent(secret);
    if (encoded !== secret) {
      clean = clean.split(encoded).join("[REDACTED]");
    }
  }
  return clean.slice(0, 240);
}

export function logGbpEvent(
  level: "info" | "warn" | "error",
  event: string,
  details: Record<string, unknown> = {}
): void {
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    service: "gbp_oauth",
    event,
    ...details,
  });
  if (level === "info") {
    console.info(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.error(line);
  }
}

function getUpstashConfigOrThrow(): UpstashConfig {
  const rawUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const rawToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!rawUrl || !rawToken) {
    throw new GbpIntegrationError(
      "Upstash Redis configuration is missing.",
      503,
      "redis_not_configured"
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new GbpIntegrationError(
      "Upstash Redis URL is invalid.",
      503,
      "redis_invalid_url"
    );
  }

  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new GbpIntegrationError(
      "Upstash Redis URL must not contain credentials, query parameters, or fragments.",
      503,
      "redis_invalid_url"
    );
  }

  const isLocalDev =
    parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
    process.env.NODE_ENV !== "production" &&
    !process.env.VERCEL;

  if (parsed.protocol !== "https:" && !isLocalDev) {
    throw new GbpIntegrationError(
      "Upstash Redis URL must use HTTPS.",
      503,
      "redis_insecure_url"
    );
  }

  return {
    url: rawUrl.replace(/\/+$/, ""),
    token: rawToken,
  };
}

export function isGbpRedisConfigured(): boolean {
  try {
    getUpstashConfigOrThrow();
    return true;
  } catch {
    return false;
  }
}

function getEncryptionKeyOrThrow(): Buffer {
  const rawKey = process.env.GBP_TOKEN_ENCRYPTION_KEY?.trim();
  if (!rawKey) {
    throw new GbpIntegrationError(
      "Token encryption key is not configured.",
      503,
      "encryption_key_missing"
    );
  }

  if (/^[0-9a-fA-F]{64}$/.test(rawKey)) {
    return Buffer.from(rawKey, "hex");
  }

  const normalizedB64 = rawKey.replace(/-/g, "+").replace(/_/g, "/");
  if (/^[A-Za-z0-9+/]+=*$/.test(normalizedB64)) {
    const decoded = Buffer.from(normalizedB64, "base64");
    if (decoded.length === 32) {
      return decoded;
    }
  }

  throw new GbpIntegrationError(
    "Token encryption key must encode exactly 32 bytes (64-char hex or base64).",
    503,
    "encryption_key_invalid"
  );
}

export function isGbpEncryptionConfigured(): boolean {
  try {
    getEncryptionKeyOrThrow();
    return true;
  } catch {
    return false;
  }
}

export function encryptTokenBundle(bundle: GbpTokenBundle): string {
  const key = getEncryptionKeyOrThrow();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(TOKEN_ENVELOPE_AAD);

  const plaintext = Buffer.from(JSON.stringify(bundle), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();

  const envelope: EncryptedEnvelope = {
    v: 1,
    alg: "A256GCM",
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    ciphertext: encrypted.toString("base64"),
  };

  return JSON.stringify(envelope);
}

export function decryptTokenBundle(serialized: string): GbpTokenBundle {
  const key = getEncryptionKeyOrThrow();

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new GbpIntegrationError(
      "Stored credential envelope is corrupted.",
      500,
      "token_envelope_invalid_json"
    );
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new GbpIntegrationError(
      "Stored credential envelope has unexpected format.",
      500,
      "token_envelope_invalid"
    );
  }

  const env = parsed as Partial<EncryptedEnvelope>;
  if (
    env.v !== 1 ||
    env.alg !== "A256GCM" ||
    typeof env.iv !== "string" ||
    typeof env.tag !== "string" ||
    typeof env.ciphertext !== "string"
  ) {
    throw new GbpIntegrationError(
      "Stored credential envelope version or fields are invalid.",
      500,
      "token_envelope_unsupported"
    );
  }

  const iv = Buffer.from(env.iv, "base64");
  const tag = Buffer.from(env.tag, "base64");
  const ciphertext = Buffer.from(env.ciphertext, "base64");

  if (iv.length !== 12 || tag.length !== 16 || ciphertext.length === 0) {
    throw new GbpIntegrationError(
      "Stored credential envelope parameters are invalid.",
      500,
      "token_envelope_bad_params"
    );
  }

  let decrypted: Buffer;
  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAAD(TOKEN_ENVELOPE_AAD);
    decipher.setAuthTag(tag);
    decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch {
    throw new GbpIntegrationError(
      "Unable to decrypt stored credentials. Verify GBP_TOKEN_ENCRYPTION_KEY.",
      500,
      "token_decrypt_failed"
    );
  }

  let bundle: unknown;
  try {
    bundle = JSON.parse(decrypted.toString("utf8"));
  } catch {
    throw new GbpIntegrationError(
      "Decrypted credential payload is invalid.",
      500,
      "token_payload_invalid"
    );
  }

  const candidate = bundle as Partial<GbpTokenBundle>;
  if (
    typeof candidate?.refreshToken !== "string" ||
    candidate.refreshToken.trim().length === 0 ||
    typeof candidate.scope !== "string" ||
    typeof candidate.connectedAt !== "string"
  ) {
    throw new GbpIntegrationError(
      "Decrypted credential payload is missing required fields.",
      500,
      "token_payload_incomplete"
    );
  }

  return {
    refreshToken: candidate.refreshToken,
    scope: candidate.scope,
    tokenType: typeof candidate.tokenType === "string" ? candidate.tokenType : "Bearer",
    connectedAt: candidate.connectedAt,
    updatedAt: typeof candidate.updatedAt === "string" ? candidate.updatedAt : candidate.connectedAt,
    keyVersion: 1,
  };
}

export async function runRedisCommand(command: string[], fetchImpl: typeof fetch = fetch): Promise<unknown> {
  const config = getUpstashConfigOrThrow();

  let resp: Response;
  try {
    resp = await fetchImpl(config.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
  } catch (err) {
    logGbpEvent("error", "redis_request_failed", {
      command: command[0],
      errorType: err instanceof Error ? err.name : "UnknownError",
    });
    throw new GbpIntegrationError(
      "Unable to reach Upstash Redis store.",
      503,
      "redis_unreachable"
    );
  }

  if (!resp.ok) {
    logGbpEvent("error", "redis_http_error", {
      command: command[0],
      status: resp.status,
    });
    throw new GbpIntegrationError(
      "Upstash Redis store returned an error.",
      503,
      "redis_http_error"
    );
  }

  let data: { result?: unknown; error?: unknown };
  try {
    data = (await resp.json()) as { result?: unknown; error?: unknown };
  } catch {
    throw new GbpIntegrationError(
      "Upstash Redis store returned invalid JSON.",
      503,
      "redis_invalid_response"
    );
  }

  if (!data || typeof data !== "object") {
    throw new GbpIntegrationError(
      "Upstash Redis store returned an invalid payload.",
      503,
      "redis_invalid_response"
    );
  }

  if (typeof data.error === "string" && data.error.length > 0) {
    logGbpEvent("error", "redis_command_error", {
      command: command[0],
      details: redactSensitive(data.error, [config.token]),
    });
    throw new GbpIntegrationError(
      "Upstash Redis command failed.",
      503,
      "redis_command_error"
    );
  }

  return data.result;
}

export async function saveOAuthState(
  state: string,
  record: GbpOAuthStateRecord,
  ttlSeconds: number = GBP_STATE_TTL_SECONDS
): Promise<void> {
  const normalizedNonceHash = record.nonceHash.toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(normalizedNonceHash)) {
    throw new GbpIntegrationError(
      "OAuth state nonce hash is invalid.",
      500,
      "invalid_nonce_hash"
    );
  }
  const key = `${GBP_STATE_KEY_PREFIX}${sha256Hex(state)}`;
  const storedRecord: GbpOAuthStateRecord = {
    ...record,
    nonceHash: normalizedNonceHash,
  };
  const payload = `${normalizedNonceHash}\n${JSON.stringify(storedRecord)}`;
  const result = await runRedisCommand(["SET", key, payload, "EX", String(ttlSeconds)]);
  if (result !== "OK") {
    throw new GbpIntegrationError(
      "Failed to persist OAuth authorization state.",
      503,
      "redis_state_write_failed"
    );
  }
}

export async function consumeOAuthStateIfNonceMatches(
  state: string,
  nonce: string
): Promise<ConsumeOAuthStateResult> {
  const key = `${GBP_STATE_KEY_PREFIX}${sha256Hex(state)}`;
  const providedNonceHash = sha256Hex(nonce).toLowerCase();
  const raw = await runRedisCommand(["EVAL", CONSUME_STATE_IF_NONCE_LUA, "1", key, providedNonceHash]);

  if (!Array.isArray(raw) || raw.length < 2 || typeof raw[0] !== "string") {
    return { status: "invalid" };
  }

  const outcome = raw[0];
  if (outcome === "MISSING") return { status: "missing" };
  if (outcome === "MISMATCH") return { status: "mismatch" };
  if (outcome !== "OK" || typeof raw[1] !== "string" || raw[1].length === 0) {
    return { status: "invalid" };
  }

  try {
    const parsed = JSON.parse(raw[1]) as Partial<GbpOAuthStateRecord>;
    if (
      typeof parsed.nonceHash !== "string" ||
      typeof parsed.codeVerifier !== "string" ||
      typeof parsed.createdAt !== "number" ||
      typeof parsed.expiresAt !== "number"
    ) {
      return { status: "invalid" };
    }
    if (!timingSafeEqualHex(providedNonceHash, parsed.nonceHash)) {
      return { status: "mismatch" };
    }
    return {
      status: "ok",
      record: {
        nonceHash: parsed.nonceHash,
        codeVerifier: parsed.codeVerifier,
        createdAt: parsed.createdAt,
        expiresAt: parsed.expiresAt,
      },
    };
  } catch {
    return { status: "invalid" };
  }
}

export async function saveEncryptedTokenBundle(bundle: GbpTokenBundle): Promise<void> {
  const encrypted = encryptTokenBundle(bundle);
  const result = await runRedisCommand(["SET", GBP_TOKEN_KEY, encrypted]);
  if (result !== "OK") {
    throw new GbpIntegrationError(
      "Failed to persist encrypted OAuth credentials.",
      503,
      "redis_token_write_failed"
    );
  }
}

export async function loadEncryptedTokenBundle(): Promise<GbpTokenBundle | null> {
  const raw = await runRedisCommand(["GET", GBP_TOKEN_KEY]);
  if (raw === null || raw === undefined) {
    return null;
  }
  if (typeof raw !== "string") {
    throw new GbpIntegrationError(
      "Stored OAuth credential record has unexpected type.",
      500,
      "redis_token_bad_type"
    );
  }
  return decryptTokenBundle(raw);
}

export async function deleteEncryptedTokenBundle(): Promise<boolean> {
  const result = await runRedisCommand(["DEL", GBP_TOKEN_KEY]);
  return Number(result) > 0;
}

export interface GbpReviewsCacheRecord<T = unknown> {
  v: 1;
  cachedAt: string;
  expiresAt: number;
  staleUntil: number;
  data: T;
}

export type GbpReviewsCacheLookup<T = unknown> =
  | { status: "miss" }
  | { status: "expired"; cachedAt: string }
  | { status: "fresh"; entry: GbpReviewsCacheRecord<T> }
  | { status: "stale"; entry: GbpReviewsCacheRecord<T> };

function getReviewsCacheKeyOrThrow(locationId: string): string {
  if (!REVIEWS_CACHE_ID_REGEX.test(locationId)) {
    throw new GbpIntegrationError(
      "Invalid location identifier for reviews cache key.",
      400,
      "reviews_cache_invalid_key"
    );
  }
  return `${GBP_REVIEWS_CACHE_KEY_PREFIX}${locationId}`;
}

export async function loadCachedGbpReviews<T = unknown>(
  locationId: string,
  nowMs: number = Date.now()
): Promise<GbpReviewsCacheLookup<T>> {
  const key = getReviewsCacheKeyOrThrow(locationId);
  const raw = await runRedisCommand(["GET", key]);

  if (raw === null || raw === undefined) {
    return { status: "miss" };
  }

  if (typeof raw !== "string") {
    throw new GbpIntegrationError(
      "Cached reviews record has unexpected type.",
      500,
      "reviews_cache_invalid"
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new GbpIntegrationError(
      "Cached reviews payload is corrupted.",
      500,
      "reviews_cache_invalid"
    );
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new GbpIntegrationError(
      "Cached reviews envelope has unexpected format.",
      500,
      "reviews_cache_invalid"
    );
  }

  const candidate = parsed as Partial<GbpReviewsCacheRecord<T>>;
  if (
    candidate.v !== 1 ||
    typeof candidate.cachedAt !== "string" ||
    typeof candidate.expiresAt !== "number" ||
    !Number.isFinite(candidate.expiresAt) ||
    typeof candidate.staleUntil !== "number" ||
    !Number.isFinite(candidate.staleUntil) ||
    typeof candidate.data !== "object" ||
    candidate.data === null ||
    Array.isArray(candidate.data)
  ) {
    throw new GbpIntegrationError(
      "Cached reviews envelope is missing required fields.",
      500,
      "reviews_cache_invalid"
    );
  }

  if (nowMs >= candidate.staleUntil) {
    return { status: "expired", cachedAt: candidate.cachedAt };
  }

  const entry: GbpReviewsCacheRecord<T> = {
    v: 1,
    cachedAt: candidate.cachedAt,
    expiresAt: candidate.expiresAt,
    staleUntil: candidate.staleUntil,
    data: candidate.data,
  };

  if (nowMs < entry.expiresAt) {
    return { status: "fresh", entry };
  }

  return { status: "stale", entry };
}

export async function saveCachedGbpReviews<T = unknown>(
  locationId: string,
  data: T,
  nowMs: number = Date.now()
): Promise<GbpReviewsCacheRecord<T>> {
  const key = getReviewsCacheKeyOrThrow(locationId);
  const entry: GbpReviewsCacheRecord<T> = {
    v: 1,
    cachedAt: new Date(nowMs).toISOString(),
    expiresAt: nowMs + GBP_REVIEWS_FRESH_TTL_SECONDS * 1000,
    staleUntil: nowMs + GBP_REVIEWS_STALE_TTL_SECONDS * 1000,
    data,
  };

  const result = await runRedisCommand([
    "SET",
    key,
    JSON.stringify(entry),
    "EX",
    String(GBP_REVIEWS_STALE_TTL_SECONDS),
  ]);

  if (result !== "OK") {
    throw new GbpIntegrationError(
      "Failed to persist Google Business Profile reviews cache.",
      503,
      "reviews_cache_write_failed"
    );
  }

  return entry;
}

const RELEASE_LOCK_IF_TOKEN_LUA = `
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end
`;

export async function acquireGbpReviewsRefreshLock(ttlSeconds: number = 120): Promise<string | null> {
  const safeTtl = Math.max(10, Math.min(600, Math.floor(ttlSeconds)));
  const token = crypto.randomBytes(16).toString("hex");
  const result = await runRedisCommand([
    "SET",
    GBP_REVIEWS_LOCK_KEY,
    token,
    "NX",
    "EX",
    String(safeTtl),
  ]);
  return result === "OK" ? token : null;
}

export async function releaseGbpReviewsRefreshLock(token: string): Promise<boolean> {
  if (!token || typeof token !== "string") {
    return false;
  }
  try {
    const result = await runRedisCommand([
      "EVAL",
      RELEASE_LOCK_IF_TOKEN_LUA,
      "1",
      GBP_REVIEWS_LOCK_KEY,
      token,
    ]);
    return Number(result) > 0;
  } catch (err) {
    logGbpEvent("warn", "reviews_refresh_lock_release_failed", {
      code: err instanceof GbpIntegrationError ? err.code : "lock_release_error",
    });
    return false;
  }
}
