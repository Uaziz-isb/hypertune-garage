export const HYPERTUNE_GOOGLE_MAPS_URL = 'https://maps.google.com/?cid=17560337124718439273';
export const HOMEPAGE_GOOGLE_REVIEWS_LIMIT = 6;
export const MAX_PUBLIC_GOOGLE_REVIEWS = 25;
export const TESTIMONIALS_GOOGLE_REVIEWS_LIMIT = 30;
export const MIN_ELIGIBLE_REVIEW_WORDS = 15;
export const MIN_ELIGIBLE_REVIEW_CHARS = 80;

export interface PublicGoogleReview {
  id: string;
  authorName?: string;
  authorPhotoUrl?: string;
  rating: number;
  text?: string;
  createTime?: string;
  updateTime?: string;
  reviewUrl?: string;
}

export interface PublicGoogleReviewsSummary {
  averageRating: number;
  reviewCount: number;
}

export interface PublicGoogleReviewsLocation {
  title: string;
  locality?: string;
  regionCode?: string;
  googleMapsUrl: string;
}

export interface PublicGoogleReviewsCacheMeta {
  status: 'fresh' | 'stale' | 'miss' | 'expired';
  stale: boolean;
  cachedAt: string | null;
}

export interface PublicGoogleReviewsResponse {
  success: true;
  available: boolean;
  status: 'ok' | 'cache_miss' | 'cache_expired';
  source: 'google_business_profile';
  retrievedAt: string | null;
  location: PublicGoogleReviewsLocation;
  summary: PublicGoogleReviewsSummary | null;
  totalSize: number | null;
  retrievedCount: number;
  complete: boolean;
  reviews: PublicGoogleReview[];
  homepageReviews: PublicGoogleReview[];
  cache: PublicGoogleReviewsCacheMeta;
  message?: string;
}

// Sentiment-neutral topic groups that reward informative customer feedback
// describing actual HyperTune Garage services, workmanship, communication,
// and outcomes—including constructive or critical experiences.
const TOPIC_KEYWORD_GROUPS: ReadonlyArray<ReadonlyArray<string>> = [
  [
    'ppf',
    'wrap',
    'ceramic',
    'coating',
    'detailing',
    'polish',
    'paint',
    'dent',
    'diagnostic',
    'diagnostics',
    'scan',
    'scanner',
    'engine',
    'brake',
    'brakes',
    'suspension',
    'steering',
    'transmission',
    'gearbox',
    'oil',
    'tune',
    'tuning',
    'alignment',
    'ac',
    'electrical',
    'hybrid',
    'ev',
    'battery',
    'maintenance',
    'service',
    'repair',
    'repairs',
    'overhaul',
    'inspection',
    'checkup',
  ],
  [
    'workmanship',
    'quality',
    'clean',
    'neat',
    'care',
    'attention',
    'detail',
    'finish',
    'fitment',
    'seamless',
    'thorough',
    'professional',
    'skilled',
    'experienced',
    'technician',
    'technicians',
    'mechanic',
    'mechanics',
    'team',
    'staff',
  ],
  [
    'communication',
    'update',
    'updates',
    'photo',
    'photos',
    'video',
    'whatsapp',
    'quote',
    'estimate',
    'price',
    'pricing',
    'transparent',
    'honest',
    'explained',
    'timely',
    'delivery',
    'warranty',
    'response',
    'informed',
  ],
  [
    'drive',
    'driving',
    'smooth',
    'result',
    'results',
    'issue',
    'issues',
    'problem',
    'problems',
    'fixed',
    'solved',
    'experience',
    'recommend',
    'visit',
    'car',
    'vehicle',
    'workshop',
    'garage',
    'wait',
    'delay',
    'concern',
    'concerns',
    'mistake',
    'follow',
  ],
];

function parseOptionalTimestampMs(iso: string | undefined): number | null {
  if (typeof iso !== 'string' || !iso.trim()) return null;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseTimestampMs(iso: string | undefined): number {
  return parseOptionalTimestampMs(iso) ?? 0;
}

function compareOptionalTimestampsDesc(a: number | null, b: number | null): number {
  if (a !== null && b === null) return -1;
  if (a === null && b !== null) return 1;
  if (a !== null && b !== null && b !== a) return b - a;
  return 0;
}

function getReviewWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

const BUSINESS_AUTHOR_PATTERN = /^\s*hypertune\s+garage\b/i;

function countDistinctSentences(text: string): number {
  return text.split(/[.!?]+/).filter((segment) => segment.trim().length > 8).length;
}

function hasTopicKeywordMatch(words: ReadonlyArray<string>): boolean {
  const wordSet = new Set(words);
  for (const group of TOPIC_KEYWORD_GROUPS) {
    for (const kw of group) {
      if (wordSet.has(kw)) return true;
    }
  }
  return false;
}

/**
 * Returns true if the author name identifies HyperTune Garage itself (business/owner).
 */
export function isBusinessOrOwnerAuthor(authorName: string | undefined): boolean {
  if (typeof authorName !== 'string') return false;
  return BUSINESS_AUTHOR_PATTERN.test(authorName);
}

export const HOMEPAGE_EXCLUDED_REVIEW_AUTHORS: ReadonlySet<string> = new Set([
  'bilal muhammad',
  'muhammad ali',
  'muhammed abdullah umer',
]);

export function isExcludedFromHomepageReviews(authorName: string | undefined): boolean {
  if (typeof authorName !== 'string') return false;
  const normalized = authorName
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return HOMEPAGE_EXCLUDED_REVIEW_AUTHORS.has(normalized);
}

/**
 * Enforces strict shared eligibility rules across Homepage and Testimonials:
 * - Genuine customer-authored Google reviews only (excludes business/owner author).
 * - Excludes star-only, empty, one-line, and short generic comments lacking detail.
 * - Star-rating-neutral: lower-rated substantive reviews are always eligible.
 */
export function isEligibleCustomerReview(review: PublicGoogleReview): boolean {
  if (!review || typeof review.id !== 'string' || review.id.trim().length === 0) {
    return false;
  }
  if (
    typeof review.rating !== 'number' ||
    !Number.isInteger(review.rating) ||
    review.rating < 1 ||
    review.rating > 5
  ) {
    return false;
  }
  if (isBusinessOrOwnerAuthor(review.authorName)) {
    return false;
  }

  const trimmed = typeof review.text === 'string' ? review.text.trim() : '';
  if (!trimmed || trimmed.length < MIN_ELIGIBLE_REVIEW_CHARS) {
    return false;
  }

  const words = getReviewWords(trimmed);
  if (words.length < MIN_ELIGIBLE_REVIEW_WORDS) {
    return false;
  }

  const hasSubstantiveDetail =
    countDistinctSentences(trimmed) >= 2 ||
    hasTopicKeywordMatch(words) ||
    words.length >= 20;

  return hasSubstantiveDetail;
}

/**
 * Computes a deterministic, star-rating-neutral informativeness score so detailed
 * reviews describing real service experiences outrank brief comments.
 */
export function scoreGoogleReviewForDetail(
  review: PublicGoogleReview,
  referenceNowMs: number
): number {
  const text = typeof review.text === 'string' ? review.text : '';
  const trimmed = text.trim();
  if (!trimmed) {
    // Empty-comment reviews remain valid but always rank below written feedback.
    const ts = parseTimestampMs(review.updateTime || review.createTime);
    return ts > 0 ? 1 : 0;
  }

  const words = getReviewWords(trimmed);
  const wordSet = new Set(words);
  const wordCount = words.length;
  const charCount = trimmed.length;

  // Base credit for having written feedback plus capped word-length substance.
  let score = 40 + Math.min(wordCount, 120);

  if (charCount >= 120) score += 25;
  if (charCount >= 250) score += 15;
  const sentenceCount = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 8).length;
  if (sentenceCount >= 2) score += 10;

  // Neutral service/workmanship/communication/experience coverage.
  let groupsMatched = 0;
  let uniqueKeywordHits = 0;
  for (const group of TOPIC_KEYWORD_GROUPS) {
    let matchedInGroup = false;
    for (const kw of group) {
      if (wordSet.has(kw)) {
        uniqueKeywordHits++;
        matchedInGroup = true;
      }
    }
    if (matchedInGroup) groupsMatched++;
  }
  score += Math.min(groupsMatched, 4) * 15;
  score += Math.min(uniqueKeywordHits * 2, 20);

  // Moderate recency tie-breaker (max +20) so older detailed reviews keep priority
  // over short newer comments.
  const ts = parseTimestampMs(review.updateTime || review.createTime);
  if (ts > 0 && referenceNowMs >= ts) {
    const ageDays = (referenceNowMs - ts) / (24 * 60 * 60 * 1000);
    if (ageDays <= 90) score += 20;
    else if (ageDays <= 180) score += 15;
    else if (ageDays <= 365) score += 10;
    else if (ageDays <= 730) score += 5;
  }

  return score;
}

function deduplicateEligibleGoogleReviews(
  reviews: ReadonlyArray<PublicGoogleReview>
): PublicGoogleReview[] {
  const byId = new Map<string, PublicGoogleReview>();

  for (const review of reviews) {
    const id = typeof review.id === 'string' ? review.id.trim() : '';
    if (!id) continue;

    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, review);
      continue;
    }

    const existingTs = parseTimestampMs(existing.updateTime || existing.createTime);
    const candidateTs = parseTimestampMs(review.updateTime || review.createTime);
    const existingLen = (existing.text || '').length;
    const candidateLen = (review.text || '').length;

    if (candidateTs > existingTs || (candidateTs === existingTs && candidateLen > existingLen)) {
      byId.set(id, review);
    }
  }

  return Array.from(byId.values()).filter(isEligibleCustomerReview);
}

/**
 * Deduplicates by stable review ID (keeping the latest update or longer text)
 * and sorts deterministically by detail score without star-rating bias.
 */
export function selectDetailedGoogleReviews(
  reviews: ReadonlyArray<PublicGoogleReview>,
  referenceNowMs: number
): PublicGoogleReview[] {
  const eligible = deduplicateEligibleGoogleReviews(reviews);
  const scored = eligible.map((review) => ({
    review,
    score: scoreGoogleReviewForDetail(review, referenceNowMs),
    timestampMs: parseTimestampMs(review.updateTime || review.createTime),
    textLength: (review.text || '').trim().length,
  }));

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.timestampMs !== a.timestampMs) return b.timestampMs - a.timestampMs;
    if (b.textLength !== a.textLength) return b.textLength - a.textLength;
    return a.review.id.localeCompare(b.review.id);
  });

  return scored.map((entry) => entry.review);
}

/**
 * Deduplicates and filters using the shared eligibility rules, then sorts by
 * original publication date (`createTime`) descending (newest first).
 * Dated reviews always appear before missing or invalid dates.
 */
export function selectRecentEligibleGoogleReviews(
  reviews: ReadonlyArray<PublicGoogleReview>,
  limit: number = TESTIMONIALS_GOOGLE_REVIEWS_LIMIT
): PublicGoogleReview[] {
  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 0;
  if (safeLimit === 0) return [];

  const eligible = deduplicateEligibleGoogleReviews(reviews);
  const entries = eligible.map((review) => ({
    review,
    createTimeMs: parseOptionalTimestampMs(review.createTime),
    updateTimeMs: parseOptionalTimestampMs(review.updateTime),
  }));

  entries.sort((a, b) => {
    const createCmp = compareOptionalTimestampsDesc(a.createTimeMs, b.createTimeMs);
    if (createCmp !== 0) return createCmp;
    const updateCmp = compareOptionalTimestampsDesc(a.updateTimeMs, b.updateTimeMs);
    if (updateCmp !== 0) return updateCmp;
    return a.review.id.localeCompare(b.review.id);
  });

  return entries.slice(0, safeLimit).map((entry) => entry.review);
}
