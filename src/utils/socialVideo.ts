export type SocialVideoPlatform = 'instagram' | 'tiktok' | 'facebook';

export const GALLERY_VIDEO_CATEGORIES = [
  'Full Detailing',
  'PPF & Wrapping',
  'Full Tune-Up',
  'Oil Change',
  'Diagnostics & Repairs',
  'Workshop Activities',
  'Customer Deliveries',
] as const;

export type GalleryVideoCategory = (typeof GALLERY_VIDEO_CATEGORIES)[number];

export const GALLERY_CATEGORY_SLUGS: Record<GalleryVideoCategory, string> = {
  'PPF & Wrapping': 'ppf-wrapping',
  'Full Detailing': 'full-detailing',
  'Diagnostics & Repairs': 'diagnostics-repairs',
  'Full Tune-Up': 'full-tune-up',
  'Oil Change': 'oil-change',
  'Workshop Activities': 'workshop-activities',
  'Customer Deliveries': 'customer-deliveries',
};

const SLUG_TO_CATEGORY: Record<string, GalleryVideoCategory> = Object.fromEntries(
  (Object.entries(GALLERY_CATEGORY_SLUGS) as Array<[GalleryVideoCategory, string]>).map(([cat, slug]) => [slug, cat])
);

const LEGACY_CATEGORY_ALIASES: Record<string, GalleryVideoCategory> = {
  'ceramic coating & detailing': 'Full Detailing',
  'ceramic-coating-detailing': 'Full Detailing',
};

export type EmbedVerificationStatus = 'oembed_verified' | 'format_verified' | 'embed_blocked' | 'unverified';

export interface PublicGalleryVideo {
  id: string;
  title: string;
  description: string;
  platform: SocialVideoPlatform;
  originalUrl: string;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  isPlaceholderThumbnail: boolean;
  category: GalleryVideoCategory;
  featured: boolean;
  displayOrder: number;
  aspect: 'portrait' | 'landscape';
  embedStatus?: EmbedVerificationStatus;
  embedBlockReason?: string | null;
}

export interface ThumbnailCandidate {
  url: string;
  source: 'oembed' | 'og_image' | 'twitter_image' | 'manual_upload' | 'video_frame' | 'custom_url';
  label: string;
}

export interface GalleryVideoRecord extends PublicGalleryVideo {
  normalizedUrl: string;
  original_share_url?: string | null;
  resolved_video_url?: string | null;
  thumbnailCandidates?: ThumbnailCandidate[];
  active: boolean;
  embedStatus: EmbedVerificationStatus;
  verificationNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryAdminStats {
  total: number;
  published: number;
  drafts: number;
  featured: number;
}

export const SOCIAL_PROFILES = [
  {
    platform: 'facebook' as SocialVideoPlatform,
    label: 'Facebook',
    handle: 'HyperTune Garage',
    url: 'https://www.facebook.com/profile.php?id=61589327521589',
  },
  {
    platform: 'instagram' as SocialVideoPlatform,
    label: 'Instagram',
    handle: '@hyper.tunegarage',
    url: 'https://www.instagram.com/hyper.tunegarage',
  },
  {
    platform: 'tiktok' as SocialVideoPlatform,
    label: 'TikTok',
    handle: '@hypertune.garage',
    url: 'https://www.tiktok.com/@hypertune.garage',
  },
] as const;

export const FALLBACK_VIDEO_THUMBNAIL = '/images/about_cleanroom_studio_1787241321616.webp';

export const PLATFORM_LABELS: Record<SocialVideoPlatform, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
};

const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'igshid', 'is_from_webapp', 'sender_device', 'ref', 'share_id', 'rdid', 'share_url'];

const APPROVED_FACEBOOK_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'fb.watch',
  'fb.com',
  'www.fb.com',
]);

export function isApprovedFacebookHost(hostname: string): boolean {
  return APPROVED_FACEBOOK_HOSTS.has(hostname.toLowerCase());
}

const APPROVED_INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com', 'm.instagram.com']);

export function isApprovedInstagramHost(hostname: string): boolean {
  return APPROVED_INSTAGRAM_HOSTS.has(hostname.toLowerCase());
}

export function isFacebookShareUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    if (!isApprovedFacebookHost(h)) return false;
    if (h === 'fb.watch') return /^\/[A-Za-z0-9_-]{5,40}\/?$/.test(u.pathname);
    return /^\/share\/[vr]\/[A-Za-z0-9_-]{5,40}\/?$/i.test(u.pathname);
  } catch {
    return false;
  }
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidThumbnailUrl(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const t = raw.trim();
  if (t.startsWith('/images/') && !t.includes('..') && /\.(webp|svg)$/i.test(t)) return true;
  if (/^\/api\/gallery\/thumbnails\/thumb_[a-f0-9]{16}\.(webp|jpg|png)$/.test(t)) return true;
  try {
    return new URL(t).protocol === 'https:';
  } catch {
    return false;
  }
}

export function detectSocialPlatform(rawUrl: string): SocialVideoPlatform | null {
  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase().replace(/^www\.|^m\.|^web\./, '');
    if (host === 'instagram.com') return 'instagram';
    if (host === 'tiktok.com' || host === 'vm.tiktok.com' || host === 'vt.tiktok.com') return 'tiktok';
    if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com') return 'facebook';
    return null;
  } catch {
    return null;
  }
}

export interface ValidatedSocialUrlResult {
  valid: boolean;
  platform?: SocialVideoPlatform;
  originalUrl?: string;
  normalizedUrl?: string;
  embedUrl?: string | null;
  aspect?: 'portrait' | 'landscape';
  embedStatus?: EmbedVerificationStatus;
  error?: string;
  warning?: string;
}

function cleanTrackingParams(u: URL): URL {
  const copy = new URL(u.toString());
  for (const key of TRACKING_PARAMS) {
    copy.searchParams.delete(key);
  }
  copy.hash = '';
  return copy;
}

/**
 * Strict platform-specific validation for individual public social video URLs.
 * Never fabricates IDs and never accepts profile pages or arbitrary iframe URLs.
 */
export function validateSocialVideoUrl(
  rawUrl: string,
  expectedPlatform?: SocialVideoPlatform
): ValidatedSocialUrlResult {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return { valid: false, error: 'Please enter a social video URL.' };
  if (/^(javascript|data|file|vbscript|blob):/i.test(trimmed)) {
    return { valid: false, error: 'Unsupported or unsafe URL scheme.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Please enter a complete HTTPS URL from Instagram, TikTok, or Facebook.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'Only HTTPS URLs from official social platforms are allowed.' };
  }
  if (parsed.username || parsed.password) {
    return { valid: false, error: 'URLs must not contain embedded credentials.' };
  }

  const host = parsed.hostname.toLowerCase();
  const baseHost = host.replace(/^(www|m|web)\./, '');
  const detected = detectSocialPlatform(trimmed);
  if (!detected) {
    return {
      valid: false,
      error: 'Unsupported domain. Paste a public video URL from instagram.com, tiktok.com, or facebook.com.',
    };
  }
  if (expectedPlatform && detected !== expectedPlatform) {
    return {
      valid: false,
      error: `URL belongs to ${PLATFORM_LABELS[detected]}, not ${PLATFORM_LABELS[expectedPlatform]}.`,
    };
  }

  const clean = cleanTrackingParams(parsed);
  const path = clean.pathname.replace(/\/{2,}/g, '/');

  if (detected === 'instagram') {
    if (baseHost !== 'instagram.com') {
      return { valid: false, error: 'Use a direct instagram.com reel, post, or TV video URL.' };
    }
    const match = path.match(/^\/(reels?|p|tv)\/([A-Za-z0-9_-]{5,64})\/?$/i);
    if (!match) {
      return {
        valid: false,
        error: 'Use an individual Instagram Reel/Post URL (e.g. instagram.com/reel/CODE/ or /p/CODE/). Profile URLs are not supported.',
      };
    }
    const kind = match[1].toLowerCase().startsWith('reel') ? 'reel' : match[1].toLowerCase();
    const code = match[2];
    const canonical = `https://www.instagram.com/${kind}/${code}/`;
    return {
      valid: true,
      platform: 'instagram',
      originalUrl: canonical,
      normalizedUrl: canonical.toLowerCase(),
      embedUrl: `https://www.instagram.com/${kind}/${code}/embed/`,
      aspect: 'portrait',
      embedStatus: 'format_verified',
      warning: 'Confirm this Instagram Reel/Post is public and allows embedding before publishing.',
    };
  }

  if (detected === 'tiktok') {
    if (host === 'vm.tiktok.com' || host === 'vt.tiktok.com') {
      const shortPath = path.match(/^\/([A-Za-z0-9_-]{5,32})\/?$/);
      if (!shortPath) {
        return { valid: false, error: 'Invalid TikTok short video URL.' };
      }
      const canonical = `https://${host}/${shortPath[1]}/`;
      return {
        valid: true,
        platform: 'tiktok',
        originalUrl: canonical,
        normalizedUrl: canonical.toLowerCase(),
        embedUrl: null,
        aspect: 'portrait',
        embedStatus: 'unverified',
        warning: 'Shortened TikTok links cannot generate a verified embed ID. Save as draft or paste the full tiktok.com/@user/video/ID URL.',
      };
    }
    if (baseHost !== 'tiktok.com') {
      return { valid: false, error: 'Use a direct tiktok.com video URL.' };
    }
    const match = path.match(/^\/@([A-Za-z0-9._-]{1,64})\/video\/(\d{10,25})\/?$/);
    if (!match) {
      return {
        valid: false,
        error: 'Use an individual TikTok video URL (e.g. tiktok.com/@handle/video/1234567890). Profile URLs are not supported.',
      };
    }
    const canonical = `https://www.tiktok.com/@${match[1]}/video/${match[2]}`;
    return {
      valid: true,
      platform: 'tiktok',
      originalUrl: canonical,
      normalizedUrl: canonical.toLowerCase(),
      embedUrl: `https://www.tiktok.com/embed/v2/${match[2]}`,
      aspect: 'portrait',
      embedStatus: 'format_verified',
    };
  }

  // Facebook
  if (host === 'fb.watch') {
    const watchMatch = path.match(/^\/([A-Za-z0-9_-]{5,40})\/?$/);
    if (!watchMatch) {
      return { valid: false, error: 'Invalid fb.watch video URL.' };
    }
    const canonical = `https://fb.watch/${watchMatch[1]}/`;
    return {
      valid: true,
      platform: 'facebook',
      originalUrl: canonical,
      normalizedUrl: canonical.toLowerCase(),
      embedUrl: null,
      aspect: 'landscape',
      embedStatus: 'unverified',
      warning: 'Short fb.watch links should be replaced with the full facebook.com video/reel URL for reliable Meta embedding. Save as draft or use the full URL.',
    };
  }

  if (baseHost !== 'facebook.com' && baseHost !== 'fb.com') {
    return { valid: false, error: 'Use a direct facebook.com video or reel URL.' };
  }

  // Reject profile URLs explicitly
  if (/^\/profile\.php$/i.test(path) && !clean.searchParams.has('story_fbid')) {
    return { valid: false, error: 'Facebook profile URLs are not playable videos. Paste a specific video or reel URL.' };
  }

  const reelMatch = path.match(/^\/reel\/(\d{6,25})\/?$/i);
  const videosMatch = path.match(/^\/(?:[A-Za-z0-9._-]+\/)?videos\/(?:[^/]+\/)?(\d{6,25})\/?$/i);
  const watchParam = /^\/watch\/?$/i.test(path) ? clean.searchParams.get('v') : null;
  const isWatchVideo = Boolean(watchParam && /^\d{6,25}$/.test(watchParam));
  const isShareVideo = /^\/share\/[vr]\/[A-Za-z0-9_-]{5,40}\/?$/i.test(path);

  if (reelMatch) {
    const canonical = `https://www.facebook.com/reel/${reelMatch[1]}/`;
    return {
      valid: true,
      platform: 'facebook',
      originalUrl: canonical,
      normalizedUrl: canonical.toLowerCase(),
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(canonical)}&show_text=false&width=360`,
      aspect: 'portrait',
      embedStatus: 'format_verified',
      warning: 'Confirm this Facebook Reel is public so Meta allows embedding.',
    };
  }

  if (videosMatch) {
    const canonical = `https://www.facebook.com${path.endsWith('/') ? path : `${path}/`}`;
    return {
      valid: true,
      platform: 'facebook',
      originalUrl: canonical,
      normalizedUrl: canonical.toLowerCase(),
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(canonical)}&show_text=false&width=560`,
      aspect: 'landscape',
      embedStatus: 'format_verified',
      warning: 'Confirm this Facebook video is public so Meta allows embedding.',
    };
  }

  if (isWatchVideo && watchParam) {
    const canonical = `https://www.facebook.com/watch/?v=${watchParam}`;
    return {
      valid: true,
      platform: 'facebook',
      originalUrl: canonical,
      normalizedUrl: canonical.toLowerCase(),
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(canonical)}&show_text=false&width=560`,
      aspect: 'landscape',
      embedStatus: 'format_verified',
      warning: 'Confirm this Facebook video is public so Meta allows embedding.',
    };
  }

  if (isShareVideo) {
    const canonical = `https://www.facebook.com${path.endsWith('/') ? path : `${path}/`}`;
    return {
      valid: true,
      platform: 'facebook',
      originalUrl: canonical,
      normalizedUrl: canonical.toLowerCase(),
      embedUrl: null,
      aspect: 'portrait',
      embedStatus: 'unverified',
      warning: 'Facebook share video link detected. Server-side resolution will attempt to follow it to the direct Reel/Video URL before generating the official embed.',
    };
  }

  return {
    valid: false,
    error: 'Use an individual Facebook video or reel URL (/reel/ID, /videos/ID, or /watch/?v=ID). Profile URLs are not supported.',
  };
}

export function isValidGalleryCategory(value: unknown): value is GalleryVideoCategory {
  return typeof value === 'string' && (GALLERY_VIDEO_CATEGORIES as readonly string[]).includes(value);
}

export function resolveGalleryCategory(value: unknown): GalleryVideoCategory | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (isValidGalleryCategory(trimmed)) return trimmed;
  const lower = trimmed.toLowerCase();
  return SLUG_TO_CATEGORY[lower] ?? LEGACY_CATEGORY_ALIASES[lower] ?? null;
}

export function toPublicGalleryVideo(record: GalleryVideoRecord): PublicGalleryVideo {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    platform: record.platform,
    originalUrl: record.originalUrl,
    embedUrl: record.embedUrl,
    thumbnailUrl: record.thumbnailUrl,
    isPlaceholderThumbnail: record.isPlaceholderThumbnail,
    category: record.category,
    featured: record.featured,
    displayOrder: record.displayOrder,
    aspect: record.aspect,
    embedStatus: record.embedStatus,
    ...(record.embedBlockReason ? { embedBlockReason: record.embedBlockReason } : {}),
  };
}

export function formatCardDescription(raw: string | null | undefined, max = 155, min = 120): string {
  const s = typeof raw === 'string'
    ? raw.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim()
    : '';
  if (!s) return '';
  const chars = Array.from(s);
  if (chars.length <= max) return s;
  let cut = max;
  const sp = Math.max(chars.lastIndexOf(' ', max), chars.lastIndexOf('\n', max));
  if (sp >= min) cut = sp;
  else {
    while (cut > min && /[\u200D\uFE0E\uFE0F\u{1F3FB}-\u{1F3FF}]/u.test(chars[cut] || '')) cut--;
  }
  return `${chars.slice(0, cut).join('').replace(/[\s,;:\u200D]+$/u, '')}…`;
}

export function getGalleryAutoplayUrl(embedUrl: string | null, platform: SocialVideoPlatform): string | null {
  if (!embedUrl) return null;
  try {
    const u = new URL(embedUrl);
    if (u.protocol !== 'https:') return null;
    if (platform === 'tiktok' && u.hostname === 'www.tiktok.com') {
      const id = u.pathname.match(/^\/(?:embed\/v2|player\/v1)\/(\d{10,25})\/?$/)?.[1];
      if (id) return `https://www.tiktok.com/player/v1/${id}?autoplay=1`;
    }
    if (platform === 'facebook' && /^(www|web)\.facebook\.com$/.test(u.hostname) && u.pathname === '/plugins/video.php') {
      u.searchParams.set('autoplay', 'true');
      u.searchParams.delete('mute');
      u.searchParams.delete('muted');
      return u.toString();
    }
    return embedUrl;
  } catch {
    return embedUrl;
  }
}

