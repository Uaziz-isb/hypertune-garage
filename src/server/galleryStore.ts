import crypto from "crypto";
import {
  GbpIntegrationError,
  logGbpEvent,
  runRedisCommand,
} from "./gbpStore";
import {
  GALLERY_VIDEO_CATEGORIES,
  isApprovedFacebookHost,
  isFacebookShareUrl,
  isValidThumbnailUrl,
  resolveGalleryCategory,
  toPublicGalleryVideo,
  validateSocialVideoUrl,
  type EmbedVerificationStatus,
  type GalleryAdminStats,
  type GalleryVideoCategory,
  type GalleryVideoRecord,
  type PublicGalleryVideo,
  type SocialVideoPlatform,
  type ThumbnailCandidate,
} from "../utils/socialVideo";
import { fetchMetaThumbnailMetadata, getThumbnailExpiryInfo } from "./galleryThumbnails";

// Dedicated, NO-TTL Redis namespace for persistent gallery records.
// Isolated from all htg:gbp:* keys and rate-limit buckets.
export const GALLERY_VIDEOS_REDIS_KEY = "htg:gallery:videos:v1";
export const GALLERY_CATEGORY_ORDER_REDIS_KEY = "htg:gallery:category-order:v1";
const GALLERY_THUMB_REFRESH_LOCK_KEY = "htg:gallery:thumbs:refresh:lock";
const GALLERY_THUMB_LOCK_TTL_SECONDS = 300;
const PUBLIC_CACHE_TTL_MS = 30_000;
const MAX_GALLERY_ITEMS = 250;
const MAX_CAS_RETRIES = 3;
const OEMBED_TIMEOUT_MS = 3500;

export class GalleryStoreError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number = 500, code: string = "gallery_error") {
    super(message);
    this.name = "GalleryStoreError";
    this.status = status;
    this.code = code;
  }
}

interface GalleryCollectionEnvelope {
  v: 1;
  rev: number;
  updatedAt: string;
  items: GalleryVideoRecord[];
}

interface GalleryCategoryOrderEnvelope {
  v: 1;
  rev: number;
  updatedAt: string;
  order: GalleryVideoCategory[];
}

export interface GalleryVideoInput {
  url?: string;
  title?: string;
  description?: string;
  platform?: SocialVideoPlatform;
  category?: GalleryVideoCategory;
  thumbnailUrl?: string | null;
  thumbnailCandidates?: ThumbnailCandidate[];
  usePlaceholderThumbnail?: boolean;
  featured?: boolean;
  active?: boolean;
  displayOrder?: number;
}

export function logGalleryEvent(
  level: "info" | "warn" | "error",
  event: string,
  details: Record<string, unknown> = {}
): void {
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    service: "gallery",
    event,
    ...details,
  });
  if (level === "info") console.info(line);
  else if (level === "warn") console.warn(line);
  else console.error(line);
}

let cachedPublicEnvelope: {
  expiresAt: number;
  updatedAt: string | null;
  items: PublicGalleryVideo[];
  categoryOrder: GalleryVideoCategory[];
} | null = null;

export function invalidateGalleryPublicCache(): void {
  cachedPublicEnvelope = null;
}

function emptyEnvelope(): GalleryCollectionEnvelope {
  return { v: 1, rev: 0, updatedAt: new Date(0).toISOString(), items: [] };
}

function sortRecords(items: GalleryVideoRecord[]): GalleryVideoRecord[] {
  return [...items].sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    const tb = Date.parse(b.createdAt) || 0;
    const ta = Date.parse(a.createdAt) || 0;
    if (tb !== ta) return tb - ta;
    return a.id.localeCompare(b.id);
  });
}

function parseEnvelope(raw: unknown): GalleryCollectionEnvelope {
  if (raw === null || raw === undefined) return emptyEnvelope();
  if (typeof raw !== "string") {
    throw new GalleryStoreError("Gallery storage returned an unexpected format.", 503, "gallery_storage_invalid");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new GalleryStoreError("Gallery storage JSON is corrupted.", 503, "gallery_storage_invalid");
  }
  const obj = parsed as Partial<GalleryCollectionEnvelope>;
  if (
    !obj ||
    typeof obj !== "object" ||
    obj.v !== 1 ||
    typeof obj.rev !== "number" ||
    !Number.isInteger(obj.rev) ||
    !Array.isArray(obj.items)
  ) {
    throw new GalleryStoreError("Gallery storage envelope is invalid.", 503, "gallery_storage_invalid");
  }
  return {
    v: 1,
    rev: obj.rev,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : new Date(0).toISOString(),
    items: obj.items.map((item) => {
      const normalizedCategory = resolveGalleryCategory(item?.category);
      return normalizedCategory && normalizedCategory !== item.category
        ? { ...item, category: normalizedCategory }
        : item;
    }),
  };
}

function mapRedisError(err: unknown): GalleryStoreError {
  if (err instanceof GalleryStoreError) return err;
  if (err instanceof GbpIntegrationError) {
    return new GalleryStoreError("Persistent gallery storage is temporarily unavailable.", err.status, err.code);
  }
  return new GalleryStoreError("Persistent gallery storage failed.", 503, "gallery_storage_error");
}

async function readEnvelope(): Promise<GalleryCollectionEnvelope> {
  try {
    const raw = await runRedisCommand(["GET", GALLERY_VIDEOS_REDIS_KEY]);
    return parseEnvelope(raw);
  } catch (err) {
    const mapped = mapRedisError(err);
    logGalleryEvent("error", "gallery_read_failed", { code: mapped.code });
    throw mapped;
  }
}

// Atomic compare-and-swap Lua script without EX/PX TTL so gallery records are permanent.
const GALLERY_CAS_SET_LUA = `
local current = redis.call("GET", KEYS[1])
local expectedRev = tonumber(ARGV[1])
if not current then
  if expectedRev ~= 0 then
    return "CONFLICT"
  end
else
  local ok, decoded = pcall(cjson.decode, current)
  if not ok or type(decoded) ~= "table" or tonumber(decoded.rev) ~= expectedRev then
    return "CONFLICT"
  end
end
redis.call("SET", KEYS[1], ARGV[2])
return "OK"
`;

async function mutateCollection<T>(
  mutator: (items: GalleryVideoRecord[], nowIso: string) => { items: GalleryVideoRecord[]; result: T }
): Promise<{ result: T; updatedAt: string }> {
  for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
    const current = await readEnvelope();
    const nowIso = new Date().toISOString();
    const { items: nextItems, result } = mutator([...current.items], nowIso);
    const nextEnvelope: GalleryCollectionEnvelope = {
      v: 1,
      rev: current.rev + 1,
      updatedAt: nowIso,
      items: nextItems,
    };

    try {
      const outcome = await runRedisCommand([
        "EVAL",
        GALLERY_CAS_SET_LUA,
        "1",
        GALLERY_VIDEOS_REDIS_KEY,
        String(current.rev),
        JSON.stringify(nextEnvelope),
      ]);
      if (outcome === "OK") {
        invalidateGalleryPublicCache();
        return { result, updatedAt: nowIso };
      }
      if (outcome !== "CONFLICT") {
        throw new GalleryStoreError("Gallery storage update returned unexpected status.", 503, "gallery_write_failed");
      }
    } catch (err) {
      if (err instanceof GalleryStoreError) throw err;
      throw mapRedisError(err);
    }
  }

  throw new GalleryStoreError("Concurrent gallery update conflict. Please retry.", 409, "gallery_conflict");
}

function normalizeCategoryOrder(raw: unknown): GalleryVideoCategory[] {
  const seen = new Set<GalleryVideoCategory>();
  const out: GalleryVideoCategory[] = [];
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      const resolved = resolveGalleryCategory(entry);
      if (resolved && !seen.has(resolved)) {
        seen.add(resolved);
        out.push(resolved);
      }
    }
  }
  for (const cat of GALLERY_VIDEO_CATEGORIES) {
    if (!seen.has(cat)) {
      seen.add(cat);
      out.push(cat);
    }
  }
  return out;
}

function validateCategoryOrderInput(raw: unknown): GalleryVideoCategory[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new GalleryStoreError("Provide the complete ordered list of categories.", 400, "invalid_category_order");
  }
  const seen = new Set<GalleryVideoCategory>();
  const out: GalleryVideoCategory[] = [];
  for (const entry of raw) {
    const resolved = resolveGalleryCategory(entry);
    if (!resolved) {
      throw new GalleryStoreError("Category order contains an invalid category.", 400, "invalid_category_order");
    }
    if (seen.has(resolved)) {
      throw new GalleryStoreError("Category order contains duplicate categories.", 400, "invalid_category_order");
    }
    seen.add(resolved);
    out.push(resolved);
  }
  if (out.length !== GALLERY_VIDEO_CATEGORIES.length) {
    throw new GalleryStoreError("Category order must include all configured categories.", 400, "invalid_category_order");
  }
  return out;
}

function emptyCategoryOrderEnvelope(): GalleryCategoryOrderEnvelope {
  return { v: 1, rev: 0, updatedAt: new Date(0).toISOString(), order: [...GALLERY_VIDEO_CATEGORIES] };
}

function parseCategoryOrderEnvelope(raw: unknown): GalleryCategoryOrderEnvelope {
  if (raw === null || raw === undefined) return emptyCategoryOrderEnvelope();
  if (typeof raw !== "string") {
    throw new GalleryStoreError("Category order storage returned an unexpected format.", 503, "gallery_storage_invalid");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new GalleryStoreError("Category order storage JSON is corrupted.", 503, "gallery_storage_invalid");
  }
  const obj = parsed as Partial<GalleryCategoryOrderEnvelope>;
  if (
    !obj ||
    typeof obj !== "object" ||
    obj.v !== 1 ||
    typeof obj.rev !== "number" ||
    !Number.isInteger(obj.rev) ||
    !Array.isArray(obj.order)
  ) {
    throw new GalleryStoreError("Category order storage envelope is invalid.", 503, "gallery_storage_invalid");
  }
  return {
    v: 1,
    rev: obj.rev,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : new Date(0).toISOString(),
    order: normalizeCategoryOrder(obj.order),
  };
}

async function readCategoryOrderEnvelope(): Promise<GalleryCategoryOrderEnvelope> {
  try {
    const raw = await runRedisCommand(["GET", GALLERY_CATEGORY_ORDER_REDIS_KEY]);
    return parseCategoryOrderEnvelope(raw);
  } catch (err) {
    const mapped = mapRedisError(err);
    logGalleryEvent("error", "category_order_read_failed", { code: mapped.code });
    throw mapped;
  }
}

export async function getGalleryCategoryOrder(): Promise<GalleryVideoCategory[]> {
  const envelope = await readCategoryOrderEnvelope();
  return envelope.order;
}

export async function reorderGalleryCategories(rawOrder: unknown): Promise<GalleryVideoCategory[]> {
  const nextOrder = validateCategoryOrderInput(rawOrder);
  for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt++) {
    const current = await readCategoryOrderEnvelope();
    const nowIso = new Date().toISOString();
    const nextEnvelope: GalleryCategoryOrderEnvelope = {
      v: 1,
      rev: current.rev + 1,
      updatedAt: nowIso,
      order: nextOrder,
    };

    try {
      const outcome = await runRedisCommand([
        "EVAL",
        GALLERY_CAS_SET_LUA,
        "1",
        GALLERY_CATEGORY_ORDER_REDIS_KEY,
        String(current.rev),
        JSON.stringify(nextEnvelope),
      ]);
      if (outcome === "OK") {
        invalidateGalleryPublicCache();
        logGalleryEvent("info", "categories_reordered", { count: nextOrder.length });
        return nextOrder;
      }
      if (outcome !== "CONFLICT") {
        throw new GalleryStoreError("Category order update returned unexpected status.", 503, "gallery_write_failed");
      }
    } catch (err) {
      if (err instanceof GalleryStoreError) throw err;
      throw mapRedisError(err);
    }
  }

  throw new GalleryStoreError("Concurrent category order update conflict. Please retry.", 409, "gallery_conflict");
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function cleanDescription(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLen);
}

function normalizeThumbnail(
  rawUrl: unknown,
  usePlaceholder?: boolean
): { thumbnailUrl: string | null; isPlaceholderThumbnail: boolean } {
  if (usePlaceholder) {
    return { thumbnailUrl: null, isPlaceholderThumbnail: true };
  }
  const trimmed = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!trimmed) {
    return { thumbnailUrl: null, isPlaceholderThumbnail: true };
  }
  if (!isValidThumbnailUrl(trimmed)) {
    throw new GalleryStoreError(
      "Thumbnail URL must be a valid HTTPS URL or approved /images/*.webp asset.",
      400,
      "invalid_thumbnail_url"
    );
  }
  return { thumbnailUrl: trimmed, isPlaceholderThumbnail: false };
}

const FB_RESOLVE_MAX_HOPS = 5;
const FB_FETCH_TIMEOUT_MS = 4000;
const FB_PLUGIN_MAX_BYTES = 262_144;

function extractFacebookVideoId(urlStr: string | null | undefined): string | null {
  if (!urlStr) return null;
  try {
    const u = new URL(urlStr);
    if (!isApprovedFacebookHost(u.hostname)) return null;
    const p = u.pathname;
    const reel = p.match(/^\/reel\/(\d{6,25})\/?$/i);
    if (reel) return reel[1];
    const vid = p.match(/^\/(?:[A-Za-z0-9._-]+\/)?videos\/(?:[^/]+\/)?(\d{6,25})\/?$/i);
    if (vid) return vid[1];
    const w = /^\/watch\/?$/i.test(p) ? u.searchParams.get("v") : null;
    if (w && /^\d{6,25}$/.test(w)) return w;
    return null;
  } catch {
    return null;
  }
}

function getRecordKeys(record: {
  normalizedUrl: string;
  original_share_url?: string | null;
  resolved_video_url?: string | null;
}): { urls: Set<string>; fbVideoId: string | null } {
  const urls = new Set<string>([record.normalizedUrl.toLowerCase()]);
  if (record.original_share_url) urls.add(record.original_share_url.toLowerCase());
  if (record.resolved_video_url) urls.add(record.resolved_video_url.toLowerCase());
  const fbVideoId =
    extractFacebookVideoId(record.resolved_video_url) ||
    extractFacebookVideoId(record.normalizedUrl);
  return { urls, fbVideoId };
}

function isDuplicateVideo(
  items: ReadonlyArray<GalleryVideoRecord>,
  candidate: {
    normalizedUrl: string;
    original_share_url?: string | null;
    resolved_video_url?: string | null;
  },
  excludeId?: string
): boolean {
  const cand = getRecordKeys(candidate);
  return items.some((existing) => {
    if (excludeId && existing.id === excludeId) return false;
    const ex = getRecordKeys(existing);
    for (const u of cand.urls) {
      if (ex.urls.has(u)) return true;
    }
    return Boolean(cand.fbVideoId && ex.fbVideoId && cand.fbVideoId === ex.fbVideoId);
  });
}

async function resolveFacebookShareUrl(shareUrl: string): Promise<{
  resolved: boolean;
  resolvedValidation?: ReturnType<typeof validateSocialVideoUrl>;
  error?: string;
}> {
  let current = shareUrl;
  for (let hop = 0; hop < FB_RESOLVE_MAX_HOPS; hop++) {
    let parsed: URL;
    try {
      parsed = new URL(current);
    } catch {
      return { resolved: false, error: "Invalid Facebook redirect destination." };
    }
    if (parsed.protocol !== "https:" || !isApprovedFacebookHost(parsed.hostname)) {
      return { resolved: false, error: "Redirect left approved Facebook domains and was blocked." };
    }

    let resp: Response;
    try {
      resp = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "manual",
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; HyperTuneGalleryBot/1.0)",
          Accept: "text/html,application/xhtml+xml",
        },
        signal: AbortSignal.timeout(FB_FETCH_TIMEOUT_MS),
      });
    } catch {
      return { resolved: false, error: "Timed out while resolving the Facebook share link." };
    }

    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get("location");
      resp.body?.cancel?.().catch(() => {});
      if (!loc) {
        return { resolved: false, error: "Facebook share redirect did not include a target URL." };
      }
      let nextUrl: URL;
      try {
        nextUrl = new URL(loc, parsed);
      } catch {
        return { resolved: false, error: "Facebook share redirect target was invalid." };
      }
      if (nextUrl.protocol !== "https:" || !isApprovedFacebookHost(nextUrl.hostname)) {
        return { resolved: false, error: "Facebook share redirect pointed outside approved Facebook domains." };
      }
      const checked = validateSocialVideoUrl(nextUrl.toString(), "facebook");
      if (checked.valid && checked.embedUrl) {
        return { resolved: true, resolvedValidation: checked };
      }
      current = nextUrl.toString();
      continue;
    }

    resp.body?.cancel?.().catch(() => {});
    const checked = validateSocialVideoUrl(parsed.toString(), "facebook");
    if (checked.valid && checked.embedUrl) {
      return { resolved: true, resolvedValidation: checked };
    }
    return {
      resolved: false,
      error: "Facebook did not redirect this share link to a direct public Reel or Video URL.",
    };
  }
  return { resolved: false, error: "Too many redirects while resolving the Facebook share link." };
}

async function checkFacebookEmbedAvailability(embedUrl: string): Promise<{
  checked: boolean;
  blocked: boolean;
  reason?: string;
}> {
  let parsed: URL;
  try {
    parsed = new URL(embedUrl);
  } catch {
    return { checked: false, blocked: false };
  }
  if (parsed.protocol !== "https:" || parsed.hostname.toLowerCase() !== "www.facebook.com" || parsed.pathname !== "/plugins/video.php") {
    return { checked: false, blocked: false };
  }

  try {
    const resp = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "manual",
      headers: {
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html",
      },
      signal: AbortSignal.timeout(FB_FETCH_TIMEOUT_MS),
    });
    if (!resp.ok) {
      resp.body?.cancel?.().catch(() => {});
      return { checked: false, blocked: false };
    }

    const reader = resp.body?.getReader?.();
    let html = "";
    if (reader) {
      const dec = new TextDecoder();
      let bytes = 0;
      while (bytes < FB_PLUGIN_MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        html += dec.decode(value, { stream: true });
      }
      reader.cancel().catch(() => {});
    } else {
      html = (await resp.text()).slice(0, FB_PLUGIN_MAX_BYTES);
    }

    const visible = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&#0*39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();

    if (/content owned by someone else/i.test(visible)) {
      return {
        checked: true,
        blocked: true,
        reason: "Facebook reports this video cannot be embedded because it may contain content owned by someone else.",
      };
    }
    if (/can't be embedded|cannot be embedded/i.test(visible)) {
      return {
        checked: true,
        blocked: true,
        reason: "Facebook reports this video cannot be embedded.",
      };
    }

    // Playable plugins/video.php responses always include a hidden client-side error overlay
    // containing "Video unavailable / Sorry, this video could not be played." alongside active
    // player controls and media metadata. Do not flag playable embeds as blocked.
    const hasPlayablePlayer =
      /aria-label="Play Video"/i.test(html) ||
      /playable_url|browser_native_hd_url|browser_native_sd_url|dash_manifest|hd_src|sd_src/i.test(html);
    if (hasPlayablePlayer) {
      return { checked: true, blocked: false };
    }

    if (/may no longer exist|don't have permission to view it/i.test(visible)) {
      return {
        checked: true,
        blocked: true,
        reason: "Facebook reports this video may no longer exist or you don't have permission to view it.",
      };
    }
    if (/video unavailable|sorry, this video could not be played/i.test(visible)) {
      return {
        checked: true,
        blocked: true,
        reason: "Facebook reports this video is unavailable or could not be played.",
      };
    }
    return { checked: true, blocked: false };
  } catch {
    return { checked: false, blocked: false };
  }
}

export interface VerifiedSocialVideoResult {
  validation: ReturnType<typeof validateSocialVideoUrl>;
  resolutionStatus: "not_needed" | "resolved" | "failed";
  embedGenerationStatus: "generated" | "blocked" | "unavailable";
  original_share_url?: string | null;
  resolved_video_url?: string | null;
  embedBlockReason?: string | null;
  suggestedTitle?: string;
  suggestedDescription?: string;
  suggestedThumbnailUrl?: string;
  thumbnailCandidates: ThumbnailCandidate[];
  thumbnailNote?: string;
  embedStatus: EmbedVerificationStatus;
  verificationNote?: string;
}

function sanitizeThumbnailCandidates(raw: unknown): ThumbnailCandidate[] {
  if (!Array.isArray(raw)) return [];
  const allowedSources = new Set<ThumbnailCandidate["source"]>([
    "oembed",
    "og_image",
    "twitter_image",
    "manual_upload",
    "video_frame",
    "custom_url",
  ]);
  const out: ThumbnailCandidate[] = [];
  for (const entry of raw) {
    if (out.length >= 6 || !entry || typeof entry !== "object") continue;
    const rec = entry as Record<string, unknown>;
    const url = typeof rec.url === "string" ? rec.url.trim() : "";
    const src = typeof rec.source === "string" && allowedSources.has(rec.source as ThumbnailCandidate["source"])
      ? (rec.source as ThumbnailCandidate["source"])
      : "custom_url";
    const label = cleanText(rec.label, 48) || "Thumbnail";
    if (!url || !isValidThumbnailUrl(url)) continue;
    if (out.some((c) => c.url === url)) continue;
    out.push({ url, source: src, label });
  }
  return out;
}

/**
 * Safely validates and verifies social video URLs against strictly allowlisted
 * official endpoints (Facebook share redirect resolution + embed check + thumbnail metadata,
 * Instagram official oEmbed/OG metadata, TikTok official oEmbed).
 */
export async function verifySocialVideoUrlWithPlatform(
  rawUrl: string,
  expectedPlatform?: SocialVideoPlatform
): Promise<VerifiedSocialVideoResult> {
  const validation = validateSocialVideoUrl(rawUrl, expectedPlatform);
  if (!validation.valid || !validation.originalUrl || !validation.platform) {
    return {
      validation,
      resolutionStatus: "not_needed",
      embedGenerationStatus: "unavailable",
      thumbnailCandidates: [],
      embedStatus: "unverified",
    };
  }

  if (validation.platform === "facebook") {
    const isShare = isFacebookShareUrl(validation.originalUrl);
    let activeValidation = validation;
    const originalShareUrl: string | null = isShare ? validation.originalUrl : null;
    let resolvedVideoUrl: string | null = isShare ? null : validation.originalUrl;
    let resolutionStatus: "not_needed" | "resolved" | "failed" = isShare ? "failed" : "not_needed";

    if (isShare) {
      const res = await resolveFacebookShareUrl(validation.originalUrl);
      if (!res.resolved || !res.resolvedValidation || !res.resolvedValidation.originalUrl || !res.resolvedValidation.embedUrl) {
        const note = res.error || "Could not resolve this Facebook share link to a direct video or Reel URL. You may save it as a draft.";
        return {
          validation: { ...validation, embedUrl: null, embedStatus: "unverified", warning: note },
          resolutionStatus: "failed",
          embedGenerationStatus: "unavailable",
          original_share_url: originalShareUrl,
          resolved_video_url: null,
          embedBlockReason: null,
          thumbnailCandidates: [],
          embedStatus: "unverified",
          verificationNote: note,
        };
      }
      activeValidation = res.resolvedValidation;
      resolvedVideoUrl = activeValidation.originalUrl!;
      resolutionStatus = "resolved";
    }

    const [embedCheck, meta] = await Promise.all([
      activeValidation.embedUrl
        ? checkFacebookEmbedAvailability(activeValidation.embedUrl)
        : Promise.resolve<{ checked: boolean; blocked: boolean; reason?: string }>({ checked: false, blocked: false }),
      fetchMetaThumbnailMetadata("facebook", resolvedVideoUrl!),
    ]);

    const defaultThumb = meta.candidates.find((c) => {
      const exp = getThumbnailExpiryInfo(c.url);
      return !exp || !exp.isExpired;
    })?.url;

    if (embedCheck.blocked) {
      const reason = embedCheck.reason || "Facebook blocks embedding for this video.";
      const prefix = resolutionStatus === "resolved" ? `Resolved to ${resolvedVideoUrl}. ` : "";
      const note = `${prefix}${reason}`;
      return {
        validation: {
          ...activeValidation,
          embedStatus: "embed_blocked",
          warning: note,
        },
        resolutionStatus,
        embedGenerationStatus: "blocked",
        original_share_url: originalShareUrl,
        resolved_video_url: resolvedVideoUrl,
        embedBlockReason: reason,
        suggestedTitle: meta.suggestedTitle,
        suggestedDescription: meta.suggestedDescription,
        suggestedThumbnailUrl: defaultThumb,
        thumbnailCandidates: meta.candidates,
        thumbnailNote: meta.sourceNote,
        embedStatus: "embed_blocked",
        verificationNote: note,
      };
    }

    const note = resolutionStatus === "resolved"
      ? `Resolved to ${resolvedVideoUrl}. Official Facebook embed generated${embedCheck.checked ? " and no embed block detected" : " (live embed check unavailable)"}.`
      : embedCheck.checked
        ? "Official Facebook embed generated and no embed block detected."
        : "Official Facebook embed generated. Confirm the Reel/Video is public and allows embedding.";

    return {
      validation: {
        ...activeValidation,
        embedStatus: "format_verified",
        warning: undefined,
      },
      resolutionStatus,
      embedGenerationStatus: activeValidation.embedUrl ? "generated" : "unavailable",
      original_share_url: originalShareUrl,
      resolved_video_url: resolvedVideoUrl,
      embedBlockReason: null,
      suggestedTitle: meta.suggestedTitle,
      suggestedDescription: meta.suggestedDescription,
      suggestedThumbnailUrl: defaultThumb,
      thumbnailCandidates: meta.candidates,
      thumbnailNote: meta.sourceNote,
      embedStatus: "format_verified",
      verificationNote: note,
    };
  }

  if (validation.platform === "instagram") {
    const meta = await fetchMetaThumbnailMetadata("instagram", validation.originalUrl);
    return {
      validation,
      resolutionStatus: "not_needed",
      embedGenerationStatus: validation.embedUrl ? "generated" : "unavailable",
      suggestedTitle: meta.suggestedTitle,
      suggestedDescription: meta.suggestedDescription,
      suggestedThumbnailUrl: meta.candidates[0]?.url,
      thumbnailCandidates: meta.candidates,
      thumbnailNote: meta.sourceNote,
      embedStatus: validation.embedStatus || "format_verified",
      verificationNote: meta.sourceNote || validation.warning,
    };
  }

  if (validation.platform !== "tiktok" || !validation.embedUrl) {
    return {
      validation,
      resolutionStatus: "not_needed",
      embedGenerationStatus: validation.embedUrl ? "generated" : "unavailable",
      thumbnailCandidates: [],
      embedStatus: validation.embedStatus || "unverified",
      verificationNote: validation.warning,
    };
  }

  // Strictly allowlisted official TikTok oEmbed endpoint
  const oembedUrl = new URL("https://www.tiktok.com/oembed");
  oembedUrl.searchParams.set("url", validation.originalUrl);

  try {
    const resp = await fetch(oembedUrl.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(OEMBED_TIMEOUT_MS),
      redirect: "manual",
    });

    if (resp.status === 404 || resp.status === 400) {
      return {
        validation: {
          ...validation,
          embedStatus: "unverified",
          warning: "TikTok could not verify this video as public/embeddable. You may save it as a draft.",
        },
        resolutionStatus: "not_needed",
        embedGenerationStatus: "unavailable",
        thumbnailCandidates: [],
        embedStatus: "unverified",
        verificationNote: "TikTok oEmbed returned not available.",
      };
    }

    if (!resp.ok) {
      return {
        validation,
        resolutionStatus: "not_needed",
        embedGenerationStatus: "generated",
        thumbnailCandidates: [],
        embedStatus: "format_verified",
        verificationNote: "TikTok verification service was temporarily unavailable; URL format is valid.",
      };
    }

    const data = (await resp.json()) as { title?: unknown; thumbnail_url?: unknown };
    const suggestedDescription = cleanDescription(data?.title, 2000) || undefined;
    const suggestedTitle = cleanText(data?.title, 120) || undefined;
    const rawThumb = typeof data?.thumbnail_url === "string" ? data.thumbnail_url.trim() : "";
    const suggestedThumbnailUrl = rawThumb && isValidThumbnailUrl(rawThumb) ? rawThumb : undefined;
    const thumbnailCandidates: ThumbnailCandidate[] = suggestedThumbnailUrl
      ? [{ url: suggestedThumbnailUrl, source: "oembed", label: "TikTok Official Thumbnail" }]
      : [];

    return {
      validation: { ...validation, embedStatus: "oembed_verified", warning: undefined },
      resolutionStatus: "not_needed",
      embedGenerationStatus: "generated",
      suggestedTitle,
      suggestedDescription,
      suggestedThumbnailUrl,
      thumbnailCandidates,
      embedStatus: "oembed_verified",
      verificationNote: "Verified public TikTok video via official oEmbed.",
    };
  } catch {
    return {
      validation,
      resolutionStatus: "not_needed",
      embedGenerationStatus: "generated",
      thumbnailCandidates: [],
      embedStatus: "format_verified",
      verificationNote: "Live TikTok verification timed out; URL format is valid.",
    };
  }
}

export function computeAdminStats(items: ReadonlyArray<GalleryVideoRecord>): GalleryAdminStats {
  let published = 0;
  let featured = 0;
  for (const item of items) {
    if (item.active) {
      published++;
      if (item.featured) featured++;
    }
  }
  return {
    total: items.length,
    published,
    drafts: items.length - published,
    featured,
  };
}

function summarizeCategories(
  items: ReadonlyArray<PublicGalleryVideo>,
  categoryOrder: ReadonlyArray<GalleryVideoCategory> = GALLERY_VIDEO_CATEGORIES
): {
  categories: GalleryVideoCategory[];
  categoryCounts: Partial<Record<GalleryVideoCategory, number>>;
} {
  const counts: Partial<Record<GalleryVideoCategory, number>> = {};
  for (const item of items) {
    counts[item.category] = (counts[item.category] || 0) + 1;
  }
  const ordered = normalizeCategoryOrder(categoryOrder);
  return {
    categories: ordered.filter((c) => (counts[c] || 0) > 0),
    categoryCounts: counts,
  };
}

function toValidatedPublicVideo(record: GalleryVideoRecord, nowMs: number): PublicGalleryVideo {
  const pub = toPublicGalleryVideo(record);
  if (pub.isPlaceholderThumbnail || !pub.thumbnailUrl) return pub;
  const exp = getThumbnailExpiryInfo(pub.thumbnailUrl, nowMs);
  if (exp?.isExpired) {
    return { ...pub, thumbnailUrl: null, isPlaceholderThumbnail: true };
  }
  return pub;
}

export async function getPublicGalleryVideos(): Promise<{
  items: PublicGalleryVideo[];
  categories: GalleryVideoCategory[];
  categoryCounts: Partial<Record<GalleryVideoCategory, number>>;
  updatedAt: string | null;
}> {
  const now = Date.now();
  if (cachedPublicEnvelope && cachedPublicEnvelope.expiresAt > now) {
    const freshItems = cachedPublicEnvelope.items.map((item) => {
      if (item.isPlaceholderThumbnail || !item.thumbnailUrl) return item;
      const exp = getThumbnailExpiryInfo(item.thumbnailUrl, now);
      return exp?.isExpired ? { ...item, thumbnailUrl: null, isPlaceholderThumbnail: true } : item;
    });
    return {
      items: freshItems,
      ...summarizeCategories(freshItems, cachedPublicEnvelope.categoryOrder),
      updatedAt: cachedPublicEnvelope.updatedAt,
    };
  }

  const [envelope, categoryEnvelope] = await Promise.all([
    readEnvelope(),
    readCategoryOrderEnvelope(),
  ]);
  const publicItems = sortRecords(envelope.items)
    .filter((item) => item.active && Boolean(item.embedUrl))
    .map((item) => toValidatedPublicVideo(item, now));

  cachedPublicEnvelope = {
    expiresAt: now + PUBLIC_CACHE_TTL_MS,
    updatedAt: envelope.rev > 0 ? envelope.updatedAt : null,
    items: publicItems,
    categoryOrder: categoryEnvelope.order,
  };

  return {
    items: publicItems,
    ...summarizeCategories(publicItems, categoryEnvelope.order),
    updatedAt: cachedPublicEnvelope.updatedAt,
  };
}

const DEFAULT_PAGE_LIMIT = 12;
const MAX_PAGE_LIMIT = 24;

function encodePageCursor(afterId: string, offset: number): string {
  return Buffer.from(JSON.stringify({ id: afterId, o: offset }), "utf8").toString("base64url");
}

function decodePageCursor(raw?: string): { id?: string; o: number } {
  if (!raw || typeof raw !== "string" || raw.length > 200) return { o: 0 };
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as { id?: unknown; o?: unknown };
    const id = typeof parsed.id === "string" && /^vid_[a-f0-9]{16}$/.test(parsed.id) ? parsed.id : undefined;
    const o = typeof parsed.o === "number" && Number.isInteger(parsed.o) && parsed.o >= 0 ? parsed.o : 0;
    return { id, o };
  } catch {
    return { o: 0 };
  }
}

export async function getPublicGalleryPage(options: {
  category?: string;
  cursor?: string;
  limit?: number;
} = {}): Promise<{
  items: PublicGalleryVideo[];
  categories: GalleryVideoCategory[];
  categoryCounts: Partial<Record<GalleryVideoCategory, number>>;
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
  updatedAt: string | null;
}> {
  const pub = await getPublicGalleryVideos();
  const catRaw = typeof options.category === "string" ? options.category.trim() : "";
  const hasCategory = catRaw.length > 0 && catRaw.toLowerCase() !== "all";
  const resolvedCategory = hasCategory ? resolveGalleryCategory(catRaw) : null;
  const filtered = hasCategory
    ? resolvedCategory
      ? pub.items.filter((i) => i.category === resolvedCategory)
      : []
    : pub.items;

  const parsedLimit = Number(options.limit);
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0
    ? Math.max(1, Math.min(MAX_PAGE_LIMIT, Math.floor(parsedLimit)))
    : DEFAULT_PAGE_LIMIT;

  let startIndex = 0;
  if (options.cursor) {
    const decoded = decodePageCursor(options.cursor);
    if (decoded.id) {
      const idx = filtered.findIndex((i) => i.id === decoded.id);
      startIndex = idx >= 0 ? idx + 1 : Math.min(decoded.o, filtered.length);
    } else {
      startIndex = Math.min(decoded.o, filtered.length);
    }
  }

  const slice = filtered.slice(startIndex, startIndex + limit);
  const nextOffset = startIndex + slice.length;
  const hasMore = nextOffset < filtered.length && slice.length > 0;
  const nextCursor = hasMore ? encodePageCursor(slice[slice.length - 1].id, nextOffset) : null;

  return {
    items: slice,
    categories: pub.categories,
    categoryCounts: pub.categoryCounts,
    total: filtered.length,
    hasMore,
    nextCursor,
    updatedAt: pub.updatedAt,
  };
}

export async function getFeaturedGalleryVideos(limit: number = 6): Promise<{
  items: PublicGalleryVideo[];
  updatedAt: string | null;
}> {
  const safeLimit = Math.max(1, Math.min(6, Math.floor(limit)));
  const pub = await getPublicGalleryVideos();
  return {
    items: pub.items.filter((i) => i.featured).slice(0, safeLimit),
    updatedAt: pub.updatedAt,
  };
}

export async function listAdminGalleryVideos(): Promise<{
  items: GalleryVideoRecord[];
  categoryOrder: GalleryVideoCategory[];
  stats: GalleryAdminStats;
  updatedAt: string | null;
}> {
  const [envelope, categoryEnvelope] = await Promise.all([
    readEnvelope(),
    readCategoryOrderEnvelope(),
  ]);
  const sorted = sortRecords(envelope.items);
  return {
    items: sorted,
    categoryOrder: categoryEnvelope.order,
    stats: computeAdminStats(sorted),
    updatedAt: envelope.rev > 0 ? envelope.updatedAt : null,
  };
}

export async function createGalleryVideo(input: GalleryVideoInput): Promise<GalleryVideoRecord> {
  const title = cleanText(input.title, 120);
  if (!title) throw new GalleryStoreError("Video title is required.", 400, "invalid_title");
  const category = resolveGalleryCategory(input.category);
  if (!category) {
    throw new GalleryStoreError("Select a valid gallery category.", 400, "invalid_category");
  }
  let description = cleanDescription(input.description, 2000);
  const initialValidation = validateSocialVideoUrl(input.url || "", input.platform);
  if (!initialValidation.valid || !initialValidation.originalUrl || !initialValidation.normalizedUrl || !initialValidation.platform) {
    throw new GalleryStoreError(initialValidation.error || "Invalid social video URL.", 400, "invalid_video_url");
  }

  let validation = initialValidation;
  let originalShareUrl: string | null = null;
  let resolvedVideoUrl: string | null = null;
  let embedBlockReason: string | null = null;
  let verificationNote: string | undefined = initialValidation.warning;
  let embedStatus: EmbedVerificationStatus = initialValidation.embedStatus || "unverified";
  let retrievedCandidates: ThumbnailCandidate[] = [];

  const needsAutoThumb = !input.usePlaceholderThumbnail && (!input.thumbnailUrl || !String(input.thumbnailUrl).trim());
  const needsAutoDesc = !description;
  if (initialValidation.platform === "facebook" || needsAutoThumb || needsAutoDesc) {
    const verified = await verifySocialVideoUrlWithPlatform(initialValidation.originalUrl, initialValidation.platform);
    if (initialValidation.platform === "facebook") {
      validation = verified.validation;
      originalShareUrl = verified.original_share_url ?? null;
      resolvedVideoUrl = verified.resolved_video_url ?? null;
      embedBlockReason = verified.embedBlockReason ?? null;
      embedStatus = verified.embedStatus;
      verificationNote = verified.verificationNote;
    } else if (verified.embedStatus === "oembed_verified") {
      embedStatus = "oembed_verified";
    }
    retrievedCandidates = verified.thumbnailCandidates;
    if (!description && verified.suggestedDescription) {
      description = cleanDescription(verified.suggestedDescription, 2000);
    }
  }

  const wantsActive = Boolean(input.active);
  if (wantsActive && !validation.embedUrl) {
    throw new GalleryStoreError(
      verificationNote || "This URL cannot be published yet because its embed destination is unresolved. Save it as a draft instead.",
      400,
      "embed_unverified_cannot_publish"
    );
  }
  if (wantsActive && embedStatus === "embed_blocked") {
    throw new GalleryStoreError(
      embedBlockReason || verificationNote || "Facebook blocks embedding for this video. Save it as a draft or use an embed-allowed video.",
      400,
      "embed_blocked_by_platform"
    );
  }

  const suppliedCandidates = sanitizeThumbnailCandidates(input.thumbnailCandidates);
  const mergedCandidates = sanitizeThumbnailCandidates([...retrievedCandidates, ...suppliedCandidates]);
  const nowCreateMs = Date.now();
  const rawInputThumb = typeof input.thumbnailUrl === "string" ? input.thumbnailUrl.trim() : "";
  const rawInputExpired = rawInputThumb ? Boolean(getThumbnailExpiryInfo(rawInputThumb, nowCreateMs)?.isExpired) : false;
  const firstValidCandidate =
    mergedCandidates.find((c) => {
      const exp = getThumbnailExpiryInfo(c.url, nowCreateMs);
      return !exp || !exp.isExpired;
    })?.url || null;

  const effectiveThumbInput =
    !input.usePlaceholderThumbnail && (!rawInputThumb || rawInputExpired)
      ? firstValidCandidate
      : input.thumbnailUrl;

  const { thumbnailUrl, isPlaceholderThumbnail } = normalizeThumbnail(
    effectiveThumbInput,
    input.usePlaceholderThumbnail
  );

  const requestedOrder =
    typeof input.displayOrder === "number" && Number.isFinite(input.displayOrder)
      ? Math.max(0, Math.min(9999, Math.floor(input.displayOrder)))
      : null;

  const { result } = await mutateCollection((items, nowIso) => {
    if (items.length >= MAX_GALLERY_ITEMS) {
      throw new GalleryStoreError(`Gallery limit of ${MAX_GALLERY_ITEMS} videos reached.`, 400, "gallery_limit_reached");
    }
    if (
      isDuplicateVideo(items, {
        normalizedUrl: validation.normalizedUrl!,
        original_share_url: originalShareUrl,
        resolved_video_url: resolvedVideoUrl,
      })
    ) {
      throw new GalleryStoreError("This video URL already exists in the gallery.", 409, "duplicate_video_url");
    }

    const nextOrder =
      requestedOrder !== null
        ? requestedOrder
        : items.reduce((max, item) => Math.max(max, item.displayOrder), -1) + 1;

    const record: GalleryVideoRecord = {
      id: `vid_${crypto.randomBytes(8).toString("hex")}`,
      title,
      description,
      platform: validation.platform!,
      originalUrl: originalShareUrl || validation.originalUrl!,
      normalizedUrl: validation.normalizedUrl!,
      ...(originalShareUrl ? { original_share_url: originalShareUrl } : {}),
      ...(resolvedVideoUrl ? { resolved_video_url: resolvedVideoUrl } : {}),
      embedUrl: validation.embedUrl ?? null,
      thumbnailUrl,
      ...(mergedCandidates.length > 0 ? { thumbnailCandidates: mergedCandidates } : {}),
      isPlaceholderThumbnail,
      category,
      featured: Boolean(input.featured),
      active: wantsActive,
      displayOrder: nextOrder,
      aspect: validation.aspect || "portrait",
      embedStatus,
      ...(embedBlockReason ? { embedBlockReason } : {}),
      ...(verificationNote ? { verificationNote } : {}),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    items.push(record);
    return { items, result: record };
  });

  logGalleryEvent("info", "video_created", {
    id: result.id,
    platform: result.platform,
    category: result.category,
    active: result.active,
    featured: result.featured,
    embedStatus: result.embedStatus,
  });
  return result;
}

export async function updateGalleryVideo(
  id: string,
  input: GalleryVideoInput
): Promise<GalleryVideoRecord> {
  if (!/^vid_[a-f0-9]{16}$/.test(id)) {
    throw new GalleryStoreError("Invalid video ID.", 400, "invalid_video_id");
  }

  // Resolve/verify Facebook URLs before entering the synchronous CAS mutator
  let preVerifiedFb: VerifiedSocialVideoResult | null = null;
  if (input.url !== undefined) {
    const initial = validateSocialVideoUrl(input.url, input.platform);
    if (!initial.valid || !initial.originalUrl || !initial.normalizedUrl || !initial.platform) {
      throw new GalleryStoreError(initial.error || "Invalid social video URL.", 400, "invalid_video_url");
    }
    if (initial.platform === "facebook") {
      preVerifiedFb = await verifySocialVideoUrlWithPlatform(initial.originalUrl, "facebook");
    }
  }

  const { result } = await mutateCollection((items, nowIso) => {
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new GalleryStoreError("Video not found.", 404, "video_not_found");
    }

    const existing = items[idx];
    const nextTitle = input.title !== undefined ? cleanText(input.title, 120) : existing.title;
    if (!nextTitle) throw new GalleryStoreError("Video title is required.", 400, "invalid_title");

    const nextDescription =
      input.description !== undefined ? cleanDescription(input.description, 2000) : existing.description;

    const nextCategory = input.category !== undefined ? resolveGalleryCategory(input.category) : existing.category;
    if (!nextCategory) {
      throw new GalleryStoreError("Select a valid gallery category.", 400, "invalid_category");
    }

    let nextPlatform = existing.platform;
    let nextOriginalUrl = existing.originalUrl;
    let nextNormalizedUrl = existing.normalizedUrl;
    let nextOriginalShareUrl = existing.original_share_url ?? null;
    let nextResolvedVideoUrl = existing.resolved_video_url ?? null;
    let nextEmbedUrl = existing.embedUrl;
    let nextAspect = existing.aspect;
    let nextEmbedStatus = existing.embedStatus;
    let nextEmbedBlockReason = existing.embedBlockReason ?? null;
    let nextNote = existing.verificationNote;

    if (input.url !== undefined || input.platform !== undefined) {
      if (preVerifiedFb && preVerifiedFb.validation.valid && preVerifiedFb.validation.originalUrl && preVerifiedFb.validation.normalizedUrl && preVerifiedFb.validation.platform) {
        const v = preVerifiedFb.validation;
        if (
          isDuplicateVideo(
            items,
            {
              normalizedUrl: v.normalizedUrl!,
              original_share_url: preVerifiedFb.original_share_url ?? null,
              resolved_video_url: preVerifiedFb.resolved_video_url ?? null,
            },
            id
          )
        ) {
          throw new GalleryStoreError("Another video entry already uses this URL.", 409, "duplicate_video_url");
        }
        nextPlatform = v.platform!;
        nextOriginalShareUrl = preVerifiedFb.original_share_url ?? null;
        nextResolvedVideoUrl = preVerifiedFb.resolved_video_url ?? null;
        nextOriginalUrl = nextOriginalShareUrl || v.originalUrl!;
        nextNormalizedUrl = v.normalizedUrl!;
        nextEmbedUrl = v.embedUrl ?? null;
        nextAspect = v.aspect || "portrait";
        nextEmbedStatus = preVerifiedFb.embedStatus;
        nextEmbedBlockReason = preVerifiedFb.embedBlockReason ?? null;
        nextNote = preVerifiedFb.verificationNote;
      } else {
        const targetUrl = input.url !== undefined ? input.url : existing.originalUrl;
        const targetPlatform = input.platform !== undefined ? input.platform : undefined;
        const validation = validateSocialVideoUrl(targetUrl, targetPlatform);
        if (!validation.valid || !validation.originalUrl || !validation.normalizedUrl || !validation.platform) {
          throw new GalleryStoreError(validation.error || "Invalid social video URL.", 400, "invalid_video_url");
        }
        if (
          isDuplicateVideo(
            items,
            {
              normalizedUrl: validation.normalizedUrl,
              original_share_url: existing.original_share_url ?? null,
              resolved_video_url: existing.resolved_video_url ?? null,
            },
            id
          )
        ) {
          throw new GalleryStoreError("Another video entry already uses this URL.", 409, "duplicate_video_url");
        }
        nextPlatform = validation.platform;
        nextOriginalUrl = validation.originalUrl;
        nextNormalizedUrl = validation.normalizedUrl;
        nextOriginalShareUrl = validation.platform === "facebook" ? existing.original_share_url ?? null : null;
        nextResolvedVideoUrl = validation.platform === "facebook" ? existing.resolved_video_url ?? null : null;
        nextEmbedUrl = validation.embedUrl ?? null;
        nextAspect = validation.aspect || "portrait";
        nextEmbedStatus = validation.embedStatus || "unverified";
        nextEmbedBlockReason = validation.platform === "facebook" ? existing.embedBlockReason ?? null : null;
        nextNote = validation.warning;
      }
    }

    const nextActive = input.active !== undefined ? Boolean(input.active) : existing.active;
    if (nextActive && !nextEmbedUrl) {
      throw new GalleryStoreError(
        nextNote || "This video cannot be published until it has a verified embeddable URL.",
        400,
        "embed_unverified_cannot_publish"
      );
    }
    if (nextActive && nextEmbedStatus === "embed_blocked") {
      throw new GalleryStoreError(
        nextEmbedBlockReason || nextNote || "Facebook blocks embedding for this video.",
        400,
        "embed_blocked_by_platform"
      );
    }

    const thumb =
      input.thumbnailUrl !== undefined || input.usePlaceholderThumbnail !== undefined
        ? normalizeThumbnail(input.thumbnailUrl, input.usePlaceholderThumbnail)
        : {
            thumbnailUrl: existing.thumbnailUrl,
            isPlaceholderThumbnail: existing.isPlaceholderThumbnail,
          };

    const nextCandidates =
      input.thumbnailCandidates !== undefined
        ? sanitizeThumbnailCandidates(input.thumbnailCandidates)
        : preVerifiedFb?.thumbnailCandidates?.length
          ? sanitizeThumbnailCandidates([...preVerifiedFb.thumbnailCandidates, ...(existing.thumbnailCandidates || [])])
          : existing.thumbnailCandidates;

    const nextFeatured = input.featured !== undefined ? Boolean(input.featured) : existing.featured;
    const nextOrder =
      typeof input.displayOrder === "number" && Number.isFinite(input.displayOrder)
        ? Math.max(0, Math.min(9999, Math.floor(input.displayOrder)))
        : existing.displayOrder;

    const updated: GalleryVideoRecord = {
      ...existing,
      title: nextTitle,
      description: nextDescription,
      platform: nextPlatform,
      originalUrl: nextOriginalUrl,
      normalizedUrl: nextNormalizedUrl,
      ...(nextOriginalShareUrl ? { original_share_url: nextOriginalShareUrl } : {}),
      ...(nextResolvedVideoUrl ? { resolved_video_url: nextResolvedVideoUrl } : {}),
      embedUrl: nextEmbedUrl,
      thumbnailUrl: thumb.thumbnailUrl,
      ...(nextCandidates && nextCandidates.length > 0 ? { thumbnailCandidates: nextCandidates } : {}),
      isPlaceholderThumbnail: thumb.isPlaceholderThumbnail,
      category: nextCategory,
      featured: nextFeatured,
      active: nextActive,
      displayOrder: nextOrder,
      aspect: nextAspect,
      embedStatus: nextEmbedStatus,
      ...(nextEmbedBlockReason ? { embedBlockReason: nextEmbedBlockReason } : {}),
      ...(nextNote ? { verificationNote: nextNote } : {}),
      updatedAt: nowIso,
    };
    if (!nextOriginalShareUrl) delete updated.original_share_url;
    if (!nextResolvedVideoUrl) delete updated.resolved_video_url;
    if (!nextCandidates || nextCandidates.length === 0) delete updated.thumbnailCandidates;
    if (!nextEmbedBlockReason) delete updated.embedBlockReason;
    if (!nextNote) delete updated.verificationNote;

    items[idx] = updated;
    return { items, result: updated };
  });

  logGalleryEvent("info", "video_updated", {
    id: result.id,
    platform: result.platform,
    active: result.active,
    featured: result.featured,
    embedStatus: result.embedStatus,
  });
  return result;
}

export async function deleteGalleryVideo(id: string): Promise<boolean> {
  if (!/^vid_[a-f0-9]{16}$/.test(id)) {
    throw new GalleryStoreError("Invalid video ID.", 400, "invalid_video_id");
  }

  await mutateCollection((items) => {
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new GalleryStoreError("Video not found.", 404, "video_not_found");
    }
    items.splice(idx, 1);
    return { items, result: true };
  });

  logGalleryEvent("info", "video_deleted", { id });
  return true;
}

export async function reorderGalleryVideos(
  orderedIds: unknown,
  categoryRaw?: unknown
): Promise<GalleryVideoRecord[]> {
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new GalleryStoreError("Provide a non-empty list of video IDs.", 400, "invalid_reorder_payload");
  }
  const hasCategory = categoryRaw !== undefined && categoryRaw !== null && categoryRaw !== "";
  const targetCategory = hasCategory ? resolveGalleryCategory(categoryRaw) : null;
  if (hasCategory && !targetCategory) {
    throw new GalleryStoreError("Select a valid gallery category.", 400, "invalid_category");
  }

  const uniqueIds = new Set<string>();
  const cleanIds: string[] = [];
  for (const entry of orderedIds) {
    if (typeof entry !== "string" || !/^vid_[a-f0-9]{16}$/.test(entry)) {
      throw new GalleryStoreError("Reorder list contains an invalid video ID.", 400, "invalid_video_id");
    }
    if (uniqueIds.has(entry)) {
      throw new GalleryStoreError("Reorder list contains duplicate IDs.", 400, "duplicate_video_id");
    }
    uniqueIds.add(entry);
    cleanIds.push(entry);
  }

  const { result } = await mutateCollection((items, nowIso) => {
    if (targetCategory) {
      const byId = new Map<string, GalleryVideoRecord>();
      for (const item of items) byId.set(item.id, item);

      for (const id of cleanIds) {
        const found = byId.get(id);
        if (!found) {
          throw new GalleryStoreError("One or more videos no longer exist.", 404, "video_not_found");
        }
        const resolved = resolveGalleryCategory(found.category) || found.category;
        if (resolved !== targetCategory) {
          throw new GalleryStoreError(
            "Videos can only be reordered within their assigned category.",
            400,
            "video_category_mismatch"
          );
        }
      }

      const sortedAll = sortRecords(items);
      const catItems = sortedAll.filter(
        (item) => (resolveGalleryCategory(item.category) || item.category) === targetCategory
      );
      const desiredCatItems: GalleryVideoRecord[] = [];
      const placed = new Set<string>();
      for (const id of cleanIds) {
        const found = byId.get(id)!;
        desiredCatItems.push(found);
        placed.add(id);
      }
      for (const existing of catItems) {
        if (!placed.has(existing.id)) desiredCatItems.push(existing);
      }

      const catSlots = catItems.map((item) => item.displayOrder);
      const hasDuplicateSlots = new Set(catSlots).size !== catSlots.length;
      const nextOrderById = new Map<string, number>();

      if (!hasDuplicateSlots) {
        desiredCatItems.forEach((item, idx) => nextOrderById.set(item.id, catSlots[idx]));
      } else {
        let catCursor = 0;
        const nextGlobal = sortedAll.map((item) => {
          const itemCat = resolveGalleryCategory(item.category) || item.category;
          return itemCat === targetCategory ? desiredCatItems[catCursor++] : item;
        });
        nextGlobal.forEach((item, idx) => nextOrderById.set(item.id, idx));
      }

      const updated = items.map((item) => {
        const nextOrder = nextOrderById.get(item.id);
        if (nextOrder === undefined || nextOrder === item.displayOrder) return item;
        return { ...item, displayOrder: nextOrder, updatedAt: nowIso };
      });
      return { items: updated, result: sortRecords(updated) };
    }

    const orderMap = new Map<string, number>();
    cleanIds.forEach((id, idx) => orderMap.set(id, idx));

    let nextOrder = cleanIds.length;
    const updated = items.map((item) => {
      const assigned = orderMap.has(item.id) ? orderMap.get(item.id)! : nextOrder++;
      if (assigned === item.displayOrder) return item;
      return { ...item, displayOrder: assigned, updatedAt: nowIso };
    });
    return { items: updated, result: sortRecords(updated) };
  });

  logGalleryEvent("info", "videos_reordered", {
    count: cleanIds.length,
    ...(targetCategory ? { category: targetCategory } : {}),
  });
  return result;
}

const RELEASE_LOCK_LUA = `
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
end
return 0
`;

export async function refreshGalleryVideoThumbnail(id: string): Promise<GalleryVideoRecord> {
  if (!/^vid_[a-f0-9]{16}$/.test(id)) {
    throw new GalleryStoreError("Invalid video ID.", 400, "invalid_video_id");
  }
  const envelope = await readEnvelope();
  const existing = envelope.items.find((item) => item.id === id);
  if (!existing) {
    throw new GalleryStoreError("Video not found.", 404, "video_not_found");
  }

  const nowMs = Date.now();
  const expiryBefore = getThumbnailExpiryInfo(existing.thumbnailUrl, nowMs);
  const targetUrl = existing.resolved_video_url || existing.originalUrl;
  const verified = await verifySocialVideoUrlWithPlatform(targetUrl, existing.platform);
  if (verified.thumbnailCandidates.length === 0) {
    throw new GalleryStoreError(
      verified.thumbnailNote || "Platform did not return a fresh thumbnail for this video.",
      404,
      "thumbnail_unavailable"
    );
  }

  const freshCandidates = verified.thumbnailCandidates.filter((c) => {
    const info = getThumbnailExpiryInfo(c.url, nowMs);
    return !info || !info.isExpired;
  });
  if (freshCandidates.length === 0) {
    throw new GalleryStoreError(
      "Platform only returned an expired thumbnail URL. Existing record was kept unchanged.",
      502,
      "thumbnail_expired"
    );
  }

  const nextUrl = freshCandidates[0].url;
  const expiryAfter = getThumbnailExpiryInfo(nextUrl, nowMs);

  const { result } = await mutateCollection((items, nowIso) => {
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) throw new GalleryStoreError("Video not found.", 404, "video_not_found");
    const cur = items[idx];
    const preservedCustom = (cur.thumbnailCandidates || []).filter(
      (c) => c.source === "manual_upload" || c.source === "video_frame" || c.source === "custom_url"
    );
    const currentCandidate = (cur.thumbnailCandidates || []).find((c) => c.url === cur.thumbnailUrl);
    const currentIsCustom = Boolean(
      currentCandidate &&
        (currentCandidate.source === "manual_upload" ||
          currentCandidate.source === "video_frame" ||
          currentCandidate.source === "custom_url")
    );
    const currentExp = getThumbnailExpiryInfo(cur.thumbnailUrl, nowMs);
    const keepCurrentCustom = Boolean(
      currentIsCustom &&
        !cur.isPlaceholderThumbnail &&
        isValidThumbnailUrl(cur.thumbnailUrl) &&
        (!currentExp || !currentExp.isExpired)
    );
    const effectiveNextUrl = keepCurrentCustom ? cur.thumbnailUrl! : nextUrl;
    const merged = sanitizeThumbnailCandidates(
      keepCurrentCustom ? [...preservedCustom, ...freshCandidates] : [...freshCandidates, ...preservedCustom]
    );
    // Explicitly preserve description, id, originalUrl, resolved_video_url, category, active, featured, and displayOrder.
    // Sync embed verification status/reason from the fresh platform check so stale status does not linger.
    const nextEmbedBlockReason = verified.embedStatus === "embed_blocked" ? (verified.embedBlockReason ?? null) : null;
    const nextVerificationNote = verified.verificationNote;
    const updated: GalleryVideoRecord = {
      ...cur,
      thumbnailUrl: effectiveNextUrl,
      isPlaceholderThumbnail: false,
      thumbnailCandidates: merged,
      embedStatus: verified.embedStatus,
      ...(nextEmbedBlockReason ? { embedBlockReason: nextEmbedBlockReason } : {}),
      ...(nextVerificationNote ? { verificationNote: nextVerificationNote } : {}),
      updatedAt: nowIso,
    };
    if (!nextEmbedBlockReason) delete updated.embedBlockReason;
    if (!nextVerificationNote) delete updated.verificationNote;
    items[idx] = updated;
    return { items, result: updated };
  });

  logGalleryEvent("info", "video_thumbnail_refreshed", {
    id: result.id,
    platform: result.platform,
    count: result.thumbnailCandidates?.length || 0,
    changed: nextUrl !== existing.thumbnailUrl,
    expiresBefore: expiryBefore?.expiresAtIso || null,
    expiresAfter: expiryAfter?.expiresAtIso || null,
  });
  return result;
}

export interface ExpiringThumbnailRefreshSummary {
  skipped: boolean;
  reason?: string;
  checked: number;
  eligible: number;
  refreshed: number;
  failed: number;
  details: Array<{
    id: string;
    platform: SocialVideoPlatform;
    status: "refreshed" | "failed";
    expiresBefore?: string | null;
    expiresAfter?: string | null;
    error?: string;
  }>;
}

let expiringRefreshInFlight: Promise<ExpiringThumbnailRefreshSummary> | null = null;

/**
 * Selectively refreshes only thumbnails that are invalid, expired, or nearing
 * signed-CDN expiry. Uses both an in-process guard and a Redis lock to avoid
 * concurrent duplicate runs. Never invoked from public visitor GET requests.
 */
export async function refreshExpiringGalleryThumbnails(options: {
  windowHours?: number;
  maxRecords?: number;
} = {}): Promise<ExpiringThumbnailRefreshSummary> {
  if (expiringRefreshInFlight) {
    return {
      skipped: true,
      reason: "refresh_already_in_progress",
      checked: 0,
      eligible: 0,
      refreshed: 0,
      failed: 0,
      details: [],
    };
  }

  const windowHours = Math.max(1, Math.min(168, Math.floor(options.windowHours ?? 48)));
  const maxRecords = Math.max(1, Math.min(25, Math.floor(options.maxRecords ?? 10)));

  const runner = (async (): Promise<ExpiringThumbnailRefreshSummary> => {
    const lockToken = crypto.randomBytes(12).toString("hex");
    let lockAcquired = false;
    try {
      const acquired = await runRedisCommand([
        "SET",
        GALLERY_THUMB_REFRESH_LOCK_KEY,
        lockToken,
        "EX",
        String(GALLERY_THUMB_LOCK_TTL_SECONDS),
        "NX",
      ]);
      if (acquired !== "OK") {
        return {
          skipped: true,
          reason: "refresh_locked",
          checked: 0,
          eligible: 0,
          refreshed: 0,
          failed: 0,
          details: [],
        };
      }
      lockAcquired = true;

      const envelope = await readEnvelope();
      const nowMs = Date.now();
      const candidates = sortRecords(envelope.items).filter((item) => {
        if (item.isPlaceholderThumbnail) return false;
        if (!isValidThumbnailUrl(item.thumbnailUrl)) return true;
        const exp = getThumbnailExpiryInfo(item.thumbnailUrl, nowMs, windowHours);
        return Boolean(exp && (exp.isExpired || exp.isExpiringSoon));
      });

      const batch = candidates.slice(0, maxRecords);
      let refreshed = 0;
      let failed = 0;
      const details: ExpiringThumbnailRefreshSummary["details"] = [];

      for (const item of batch) {
        const before = getThumbnailExpiryInfo(item.thumbnailUrl, nowMs, windowHours);
        try {
          const updated = await refreshGalleryVideoThumbnail(item.id);
          const after = getThumbnailExpiryInfo(updated.thumbnailUrl, Date.now(), windowHours);
          refreshed += 1;
          details.push({
            id: item.id,
            platform: item.platform,
            status: "refreshed",
            expiresBefore: before?.expiresAtIso || null,
            expiresAfter: after?.expiresAtIso || null,
          });
        } catch (err) {
          failed += 1;
          details.push({
            id: item.id,
            platform: item.platform,
            status: "failed",
            expiresBefore: before?.expiresAtIso || null,
            error: err instanceof GalleryStoreError ? err.code : "refresh_failed",
          });
        }
      }

      logGalleryEvent("info", "expiring_thumbnails_batch_complete", {
        checked: envelope.items.length,
        eligible: candidates.length,
        processed: batch.length,
        refreshed,
        failed,
      });

      return {
        skipped: false,
        checked: envelope.items.length,
        eligible: candidates.length,
        refreshed,
        failed,
        details,
      };
    } finally {
      if (lockAcquired) {
        try {
          await runRedisCommand(["EVAL", RELEASE_LOCK_LUA, "1", GALLERY_THUMB_REFRESH_LOCK_KEY, lockToken]);
        } catch {
          // Lock expires automatically via TTL
        }
      }
      expiringRefreshInFlight = null;
    }
  })();

  expiringRefreshInFlight = runner;
  return runner;
}

export function getGalleryAdminToken(): string | null {
  const dedicated = process.env.GALLERY_ADMIN_TOKEN?.trim();
  if (dedicated && dedicated.length > 0) return dedicated;
  const shared = process.env.GBP_ADMIN_TOKEN?.trim();
  return shared && shared.length > 0 ? shared : null;
}
