import fs from "fs";
import path from "path";
import {
  isApprovedFacebookHost,
  isApprovedInstagramHost,
  isValidThumbnailUrl,
  type SocialVideoPlatform,
  type ThumbnailCandidate,
} from "../utils/socialVideo";

const META_FETCH_TIMEOUT_MS = 5000;
const META_MAX_HEAD_BYTES = 950_000;
const MAX_THUMBNAIL_CANDIDATES = 3;
const DEFAULT_EXPIRY_SOON_HOURS = 48;

const THUMBNAIL_DIR = path.resolve(process.cwd(), "data", "gallery-thumbnails");
const THUMB_NAME_RE = /^thumb_[a-f0-9]{16}\.(webp|jpg|png)$/;

export interface ThumbnailExpiryInfo {
  expiresAtMs: number;
  expiresAtIso: string;
  isExpired: boolean;
  isExpiringSoon: boolean;
}

/**
 * Parses signed Meta CDN expiration timestamps (oe=<hex Unix seconds>) without
 * exposing signatures. Returns null for non-expiring or local URLs.
 */
export function getThumbnailExpiryInfo(
  thumbnailUrl: string | null | undefined,
  nowMs: number = Date.now(),
  soonWindowHours: number = DEFAULT_EXPIRY_SOON_HOURS
): ThumbnailExpiryInfo | null {
  if (!thumbnailUrl || typeof thumbnailUrl !== "string") return null;
  const trimmed = thumbnailUrl.trim();
  if (!trimmed.startsWith("https://")) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  const oe = parsed.searchParams.get("oe");
  if (!oe || !/^[0-9a-f]{6,12}$/i.test(oe)) return null;
  const seconds = parseInt(oe, 16);
  if (!Number.isFinite(seconds) || seconds < 1_500_000_000 || seconds > 4_000_000_000) return null;
  const expiresAtMs = seconds * 1000;
  const soonMs = Math.max(1, soonWindowHours) * 3_600_000;
  return {
    expiresAtMs,
    expiresAtIso: new Date(expiresAtMs).toISOString(),
    isExpired: expiresAtMs <= nowMs,
    isExpiringSoon: expiresAtMs - nowMs <= soonMs,
  };
}

export function getThumbnailFilePath(filename: string): string | null {
  if (!THUMB_NAME_RE.test(filename)) return null;
  const full = path.resolve(THUMBNAIL_DIR, filename);
  if (!full.startsWith(THUMBNAIL_DIR + path.sep)) return null;
  if (!fs.existsSync(full)) return null;
  return full;
}

export function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#0*39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function decodeHtmlEntitiesPreserveLines(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#0*39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const GENERIC_PLATFORM_TEXT = /^(facebook|instagram|tiktok|log in to facebook|log in to instagram|watch on facebook|create an account or log in to instagram\.?)$/i;

function normalizePlatformCaption(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const text = raw.trim();
  if (!text || GENERIC_PLATFORM_TEXT.test(text)) return undefined;
  return text.slice(0, 2000);
}

function stripFacebookPageSuffix(text: string): string {
  const m = text.match(/^(.*)\s+\|\s+([^|]{2,60})$/s);
  return m && m[1].trim().length >= 20 ? m[1].trim() : text;
}

function pickBestOriginalDescription(
  candidates: ReadonlyArray<string | undefined>
): string | undefined {
  let best: string | undefined;
  let bestScore = -1;
  for (const raw of candidates) {
    const clean = normalizePlatformCaption(raw);
    if (!clean) continue;
    const isTruncated = /(\.\.\.|…)$/.test(clean);
    const score = clean.length - (isTruncated ? 250 : 0);
    if (score > bestScore) {
      best = clean;
      bestScore = score;
    }
  }
  return best;
}

function getMetaOembedToken(): string | null {
  const explicit = process.env.META_OEMBED_ACCESS_TOKEN?.trim();
  if (explicit) return explicit;
  const appId = process.env.META_APP_ID?.trim();
  const clientTok = process.env.META_CLIENT_TOKEN?.trim();
  if (appId && clientTok) return `${appId}|${clientTok}`;
  return null;
}

function isApprovedThumbHost(urlStr: string, platform: SocialVideoPlatform): boolean {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== "https:") return false;
    const h = u.hostname.toLowerCase();
    if (platform === "facebook" || platform === "instagram") {
      return (
        h === "fbcdn.net" ||
        h.endsWith(".fbcdn.net") ||
        h === "cdninstagram.com" ||
        h.endsWith(".cdninstagram.com") ||
        h === "fbsbx.com" ||
        h.endsWith(".fbsbx.com") ||
        isApprovedFacebookHost(h) ||
        isApprovedInstagramHost(h)
      );
    }
    return isValidThumbnailUrl(urlStr);
  } catch {
    return false;
  }
}

function extractFbVideoIdFromUrl(urlStr: string | null | undefined): string | null {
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

function isFacebookVideoThumbUrl(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    return /\/v\/t15\./i.test(u.pathname);
  } catch {
    return false;
  }
}

function isFacebookProfileOrGenericImage(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    const h = u.hostname.toLowerCase();
    const full = `${u.pathname}${u.search}`;
    if (h === "static.xx.fbcdn.net" || /\/rsrc\.php/i.test(u.pathname)) return true;
    if (/\/safe_image\.php/i.test(u.pathname)) return true;
    if (isApprovedFacebookHost(h) && /^\/images\//i.test(u.pathname)) return true;
    if (/fb_icon|facebook_logo|default_profile|profile_pic/i.test(full)) return true;
    // Meta profile picture / static avatar asset classes (not video poster frames)
    if (/\/v\/(?:t39\.30808-1|t1\.30497-1|t1\.0-1)\//i.test(u.pathname)) return true;
    // Tiny square avatar thumbnails
    if (/[?&]stp=[^&]*(?:p|s)(32|40|50|60|64|80|96|100|120)x\1\b/i.test(u.search)) return true;
    if (/\/[ps](32|40|50|60|64|80|96|100|120)x\1\//i.test(u.pathname)) return true;
    return false;
  } catch {
    return true;
  }
}

function isFacebookNonVideoMetaPage(urlStr: string | undefined): boolean {
  if (!urlStr) return false;
  try {
    const u = new URL(urlStr);
    if (!isApprovedFacebookHost(u.hostname)) return false;
    const p = u.pathname.toLowerCase();
    if (/^\/(login|recover|checkpoint|help|policies)(\/|$)/.test(p)) return true;
    if (/^\/profile\.php$/.test(p) && !u.searchParams.has("story_fbid") && !u.searchParams.has("v")) return true;
    return false;
  } catch {
    return false;
  }
}

function pushUniqueCandidate(
  list: ThumbnailCandidate[],
  urlRaw: string | null | undefined,
  source: ThumbnailCandidate["source"],
  label: string,
  platform: SocialVideoPlatform,
  flags?: { sawExpired?: boolean; rejectedGeneric?: boolean }
): void {
  if (!urlRaw) return;
  const decoded = decodeHtmlEntities(urlRaw).trim();
  if (!decoded || !isValidThumbnailUrl(decoded) || !isApprovedThumbHost(decoded, platform)) return;
  if (platform === "facebook" && isFacebookProfileOrGenericImage(decoded)) {
    if (flags) flags.rejectedGeneric = true;
    return;
  }
  const exp = getThumbnailExpiryInfo(decoded);
  if (exp?.isExpired) {
    if (flags) flags.sawExpired = true;
    return;
  }
  if (list.some((c) => c.url === decoded)) return;
  if (list.length >= MAX_THUMBNAIL_CANDIDATES) return;
  list.push({ url: decoded, source, label });
}

function extractMetaTagsFromHtml(html: string): {
  title?: string;
  description?: string;
  ogUrl?: string;
  canonicalUrl?: string;
  ogImages: string[];
  twitterImages: string[];
} {
  const headEnd = html.search(/<\/head>/i);
  const head = headEnd > 0 ? html.slice(0, headEnd) : html;
  const ogImages: string[] = [];
  const twitterImages: string[] = [];
  const descRaw: string[] = [];
  let ogUrl: string | undefined;

  for (const m of head.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const prop = (tag.match(/\bproperty\s*=\s*["']([^"']+)["']/i)?.[1] || "").toLowerCase();
    const name = (tag.match(/\bname\s*=\s*["']([^"']+)["']/i)?.[1] || "").toLowerCase();
    const content = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!content) continue;
    if (prop === "og:image" || prop === "og:image:secure_url") {
      ogImages.push(content);
    } else if (name === "twitter:image" || name === "twitter:image:src") {
      twitterImages.push(content);
    } else if (prop === "og:url" && !ogUrl) {
      ogUrl = decodeHtmlEntities(content).trim();
    } else if (prop === "og:description" || name === "description" || name === "twitter:description") {
      descRaw.push(decodeHtmlEntitiesPreserveLines(content));
    }
  }

  let canonicalUrl: string | undefined;
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = (tag.match(/\brel\s*=\s*["']([^"']+)["']/i)?.[1] || "").toLowerCase();
    if (!/\bcanonical\b/.test(rel)) continue;
    const href = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
    if (href) {
      canonicalUrl = decodeHtmlEntities(href).trim();
      break;
    }
  }

  const ogTitleMatch =
    head.match(/<meta\b[^>]*\bproperty\s*=\s*["']og:title["'][^>]*\bcontent\s*=\s*["']([^"']+)["']/i)?.[1] ||
    head.match(/<meta\b[^>]*\bcontent\s*=\s*["']([^"']+)["'][^>]*\bproperty\s*=\s*["']og:title["']/i)?.[1];

  const ogTitleFull = ogTitleMatch ? decodeHtmlEntitiesPreserveLines(ogTitleMatch) : undefined;
  const ogTitleClean = ogTitleFull ? stripFacebookPageSuffix(ogTitleFull) : undefined;
  const title = ogTitleClean && !GENERIC_PLATFORM_TEXT.test(ogTitleClean) ? ogTitleClean.slice(0, 120) : undefined;

  // Facebook places the full untruncated caption (with hashtags/emojis) in og:title
  // while truncating og:description with "...". Prefer the untruncated original text.
  const igQuote = ogTitleFull?.match(/on Instagram:\s*["“]([\s\S]+)["”]$/i)?.[1];
  const primaryDesc = pickBestOriginalDescription(descRaw);
  const allowOgTitleAsDesc = Boolean(
    ogTitleClean &&
      (igQuote ||
        !primaryDesc ||
        /(\.\.\.|…)$/.test(primaryDesc) ||
        (ogTitleClean.length > primaryDesc.length + 20 &&
          ogTitleClean.toLowerCase().startsWith(primaryDesc.replace(/(\.\.\.|…)$/, "").trim().toLowerCase().slice(0, 24))))
  );
  const description = pickBestOriginalDescription([
    igQuote,
    ...descRaw,
    allowOgTitleAsDesc ? ogTitleClean : undefined,
  ]);

  return { title, description, ogUrl, canonicalUrl, ogImages, twitterImages };
}

async function readHeadLimited(resp: Response): Promise<string> {
  const reader = resp.body?.getReader?.();
  if (!reader) {
    return (await resp.text()).slice(0, META_MAX_HEAD_BYTES);
  }
  const dec = new TextDecoder();
  let bytes = 0;
  let html = "";
  while (bytes < META_MAX_HEAD_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    html += dec.decode(value, { stream: true });
    if (/<\/head>/i.test(html)) break;
  }
  reader.cancel().catch(() => {});
  return html;
}

/**
 * Fetches Meta oEmbed metadata using optional server-side credentials when configured,
 * falling back to tokenless public oEmbed endpoints where supported.
 * Never leaks tokens or errors containing token parameters.
 */
async function fetchOembedJson(url: string): Promise<{ title?: string; description?: string; thumbnailUrl?: string }> {
  try {
    const resp = await fetch(url, {
      method: "GET",
      redirect: "manual",
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; HyperTuneGalleryBot/1.0)",
      },
      signal: AbortSignal.timeout(META_FETCH_TIMEOUT_MS),
    });
    if (!resp.ok) {
      resp.body?.cancel?.().catch(() => {});
      return {};
    }
    const ctype = (resp.headers.get("content-type") || "").toLowerCase();
    if (!ctype.includes("json")) {
      resp.body?.cancel?.().catch(() => {});
      return {};
    }
    const data = (await resp.json()) as { title?: unknown; description?: unknown; thumbnail_url?: unknown };
    const fullTitle = typeof data?.title === "string" ? decodeHtmlEntitiesPreserveLines(data.title) : undefined;
    const fullDesc = typeof data?.description === "string" ? decodeHtmlEntitiesPreserveLines(data.description) : undefined;
    return {
      title: fullTitle && !GENERIC_PLATFORM_TEXT.test(fullTitle) ? fullTitle.slice(0, 120) : undefined,
      description: pickBestOriginalDescription([fullDesc, fullTitle]),
      thumbnailUrl: typeof data?.thumbnail_url === "string" ? data.thumbnail_url.trim() : undefined,
    };
  } catch {
    return {};
  }
}

async function tryMetaOembed(
  platform: "facebook" | "instagram",
  canonicalUrl: string
): Promise<{ title?: string; description?: string; thumbnailUrl?: string }> {
  const token = getMetaOembedToken();
  if (token) {
    const graphEndpoint =
      platform === "facebook"
        ? "https://graph.facebook.com/v21.0/oembed_video"
        : "https://graph.facebook.com/v21.0/instagram_oembed";
    const graphUrl = new URL(graphEndpoint);
    graphUrl.searchParams.set("url", canonicalUrl);
    graphUrl.searchParams.set("access_token", token);
    graphUrl.searchParams.set("omitscript", "true");
    const authed = await fetchOembedJson(graphUrl.toString());
    if (authed.thumbnailUrl || authed.title || authed.description) return authed;
  }

  // Tokenless public oEmbed fallback where still supported by Meta
  const publicEndpoint =
    platform === "facebook"
      ? "https://www.facebook.com/plugins/video/oembed.json/"
      : "https://api.instagram.com/oembed/";
  const publicUrl = new URL(publicEndpoint);
  publicUrl.searchParams.set("url", canonicalUrl);
  publicUrl.searchParams.set("omitscript", "true");
  return fetchOembedJson(publicUrl.toString());
}

/**
 * Retrieves up to 3 legitimate thumbnail candidates + optional title from approved
 * Facebook or Instagram public video pages using strictly allowlisted HTTPS fetches.
 * Never bypasses login walls, private permissions, or copyright restrictions.
 */
export async function fetchMetaThumbnailMetadata(
  platform: "facebook" | "instagram",
  canonicalUrl: string
): Promise<{
  candidates: ThumbnailCandidate[];
  suggestedTitle?: string;
  suggestedDescription?: string;
  sourceNote?: string;
}> {
  const candidates: ThumbnailCandidate[] = [];
  const flags = { sawExpired: false, rejectedGeneric: false };
  let mismatchRejected = false;
  const requestedFbId = platform === "facebook" ? extractFbVideoIdFromUrl(canonicalUrl) : null;
  let suggestedTitle: string | undefined;
  let suggestedDescription: string | undefined;

  // 1. Official Meta oEmbed when server credentials are configured
  const oembed = await tryMetaOembed(platform, canonicalUrl);
  if (oembed.title) suggestedTitle = oembed.title;
  if (oembed.description) suggestedDescription = oembed.description;
  if (oembed.thumbnailUrl) {
    pushUniqueCandidate(
      candidates,
      oembed.thumbnailUrl,
      "oembed",
      `${platform === "facebook" ? "Facebook" : "Instagram"} Official oEmbed`,
      platform,
      flags
    );
  }

  // 2. Public Open Graph / Twitter Card metadata on the canonical HTTPS platform page
  let current = canonicalUrl;
  for (let hop = 0; hop < 4 && (candidates.length < MAX_THUMBNAIL_CANDIDATES || !suggestedDescription); hop++) {
    let parsed: URL;
    try {
      parsed = new URL(current);
    } catch {
      break;
    }
    const okHost =
      platform === "facebook" ? isApprovedFacebookHost(parsed.hostname) : isApprovedInstagramHost(parsed.hostname);
    if (parsed.protocol !== "https:" || !okHost) break;

    let resp: Response;
    try {
      resp = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "manual",
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; HyperTuneGalleryBot/1.0)",
          Accept: "text/html,application/xhtml+xml",
        },
        signal: AbortSignal.timeout(META_FETCH_TIMEOUT_MS),
      });
    } catch {
      break;
    }

    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get("location");
      resp.body?.cancel?.().catch(() => {});
      if (!loc) break;
      try {
        current = new URL(loc, parsed).toString();
      } catch {
        break;
      }
      continue;
    }

    if (!resp.ok) {
      resp.body?.cancel?.().catch(() => {});
      break;
    }

    try {
      const html = await readHeadLimited(resp);
      const parsedMeta = extractMetaTagsFromHtml(html);

      if (platform === "facebook") {
        const finalFbId = extractFbVideoIdFromUrl(current);
        const ogFbId = extractFbVideoIdFromUrl(parsedMeta.ogUrl);
        const canonFbId = extractFbVideoIdFromUrl(parsedMeta.canonicalUrl);
        const idMismatch =
          Boolean(requestedFbId) &&
          ((finalFbId && finalFbId !== requestedFbId) ||
            (ogFbId && ogFbId !== requestedFbId) ||
            (canonFbId && canonFbId !== requestedFbId));
        const nonVideoPage =
          isFacebookNonVideoMetaPage(current) ||
          isFacebookNonVideoMetaPage(parsedMeta.ogUrl) ||
          isFacebookNonVideoMetaPage(parsedMeta.canonicalUrl);
        if (idMismatch || nonVideoPage) {
          mismatchRejected = true;
          break;
        }
      }

      if (!suggestedTitle && parsedMeta.title) suggestedTitle = parsedMeta.title;
      suggestedDescription = pickBestOriginalDescription([suggestedDescription, parsedMeta.description]);
      const collected: ThumbnailCandidate[] = [];
      parsedMeta.ogImages.forEach((img, idx) =>
        pushUniqueCandidate(
          collected,
          img,
          "og_image",
          parsedMeta.ogImages.length > 1 ? `Official Cover ${idx + 1}` : "Official Video Thumbnail",
          platform,
          flags
        )
      );
      parsedMeta.twitterImages.forEach((img) =>
        pushUniqueCandidate(collected, img, "twitter_image", "Official Preview Image", platform, flags)
      );
      if (platform === "facebook") {
        // Prefer genuine Facebook video poster assets (t15.*) ahead of generic page/post images.
        collected.sort((a, b) => Number(isFacebookVideoThumbUrl(b.url)) - Number(isFacebookVideoThumbUrl(a.url)));
      }
      for (const c of collected) {
        if (candidates.length >= MAX_THUMBNAIL_CANDIDATES) break;
        if (!candidates.some((x) => x.url === c.url)) candidates.push(c);
      }
    } catch {
      // Ignore metadata parse failure
    }
    break;
  }

  let sourceNote: string | undefined;
  if (candidates.length === 0) {
    if (mismatchRejected) {
      sourceNote = "Facebook returned metadata for a different page or video, so its thumbnail was rejected as unverified.";
    } else if (flags.sawExpired) {
      sourceNote =
        platform === "instagram"
          ? "Instagram only returned an expired thumbnail URL. Using the Workshop Cover Placeholder until a fresh cover is available."
          : "Facebook only returned an expired thumbnail URL. Using the Workshop Cover Placeholder until a fresh cover is available.";
    } else if (flags.rejectedGeneric) {
      sourceNote = "Facebook returned only a generic/profile image instead of this video's thumbnail, so it was rejected.";
    } else {
      sourceNote =
        platform === "instagram"
          ? "Instagram did not return a public thumbnail automatically. Using the Workshop Cover Placeholder."
          : "Facebook did not supply a public thumbnail automatically. Using the Workshop Cover Placeholder.";
    }
  }

  return { candidates, suggestedTitle, suggestedDescription, sourceNote };
}
