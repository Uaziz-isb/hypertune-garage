import React, { useEffect, useState } from 'react';
import { Star, MessageSquare, ExternalLink } from 'lucide-react';
import {
  HYPERTUNE_GOOGLE_MAPS_URL,
  type PublicGoogleReview,
  type PublicGoogleReviewsResponse,
} from '../utils/googleReviewsSelection';

export const GoogleBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

let cachedPublicReviews: PublicGoogleReviewsResponse | null = null;
let inFlightReviewsPromise: Promise<PublicGoogleReviewsResponse | null> | null = null;

function isValidSafeHttpsUrl(value: string | undefined): boolean {
  if (!value) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function formatReviewDate(iso: string | undefined): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

async function fetchPublicReviewsOnce(): Promise<PublicGoogleReviewsResponse | null> {
  if (cachedPublicReviews) return cachedPublicReviews;
  if (inFlightReviewsPromise) return inFlightReviewsPromise;

  inFlightReviewsPromise = fetch('/api/google-reviews/public/', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
    .then(async (resp) => {
      if (!resp.ok) return null;
      const data = (await resp.json()) as Partial<PublicGoogleReviewsResponse>;
      if (!data || data.success !== true || data.source !== 'google_business_profile') {
        return null;
      }
      const normalized = data as PublicGoogleReviewsResponse;
      if (normalized.available) {
        cachedPublicReviews = normalized;
      }
      return normalized;
    })
    .catch(() => null)
    .finally(() => {
      inFlightReviewsPromise = null;
    });

  return inFlightReviewsPromise;
}

const ReviewerAvatar: React.FC<{ name: string; photoUrl?: string }> = ({ name, photoUrl }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (name.trim().charAt(0) || 'G').toUpperCase();
  const canRenderPhoto = !imgFailed && isValidSafeHttpsUrl(photoUrl);

  if (canRenderPhoto) {
    return (
      <img
        src={photoUrl}
        alt={name}
        width={44}
        height={44}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-11 h-11 rounded-full object-cover border-2 border-cyan-500/40 shrink-0 bg-slate-900"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-950 to-blue-900 border-2 border-cyan-500/40 flex items-center justify-center text-cyan-400 font-extrabold text-base shrink-0 shadow-inner"
    >
      {initial}
    </div>
  );
};

const StarRow: React.FC<{ rating: number }> = ({ rating }) => {
  const safeRating = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div
      className="flex items-center gap-1 pt-0.5"
      role="img"
      aria-label={`${safeRating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i <= safeRating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
          }`}
        />
      ))}
    </div>
  );
};

const GoogleReviewCard: React.FC<{
  review: PublicGoogleReview;
  fallbackUrl: string;
}> = ({ review, fallbackUrl }) => {
  const authorLabel = review.authorName?.trim() || 'Google Customer';
  const dateLabel = formatReviewDate(review.updateTime || review.createTime);
  const replyDateLabel = formatReviewDate(review.ownerReply?.updateTime);
  const destinationUrl = isValidSafeHttpsUrl(review.reviewUrl) ? review.reviewUrl! : fallbackUrl;

  return (
    <article className="bg-[#0b121e] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl flex flex-col justify-between hover:border-slate-700 transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ReviewerAvatar name={authorLabel} photoUrl={review.authorPhotoUrl} />
            <div className="min-w-0">
              <h3 className="font-extrabold text-white text-sm truncate">{authorLabel}</h3>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <GoogleBadgeIcon className="w-3 h-3 shrink-0" />
                <span>{dateLabel ? `${dateLabel} · Google` : 'Google Review'}</span>
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 bg-slate-900 border border-slate-700 text-amber-400 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0">
            <span>{review.rating}.0</span>
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          </span>
        </div>

        <StarRow rating={review.rating} />

        {review.text ? (
          <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-line break-words">
            {review.text}
          </p>
        ) : (
          <p className="text-slate-400 text-xs italic">
            Rated {review.rating} out of 5 stars on Google.
          </p>
        )}
      </div>

      <div className="space-y-3 pt-1">
        {review.ownerReply?.text && (
          <div className="pt-3 border-t border-slate-800/80 bg-slate-900/90 border border-slate-700/60 p-4 rounded-2xl space-y-1.5 border-l-4 border-l-cyan-400">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-cyan-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>HyperTune Garage — Owner</span>
              </span>
              {replyDateLabel && (
                <span className="text-slate-400 text-[10px] font-semibold">{replyDateLabel}</span>
              )}
            </div>
            <p className="text-slate-200 text-xs leading-relaxed whitespace-pre-line break-words">
              {review.ownerReply.text}
            </p>
          </div>
        )}

        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-end">
          <a
            href={destinationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <span>{isValidSafeHttpsUrl(review.reviewUrl) ? 'View review on Google' : 'View on Google'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </article>
  );
};

interface GoogleReviewsWidgetProps {
  compact?: boolean;
  showTitle?: boolean;
  initialData?: PublicGoogleReviewsResponse | null;
}

export const GoogleReviewsWidget: React.FC<GoogleReviewsWidgetProps> = ({
  compact = false,
  showTitle = true,
  initialData,
}) => {
  const [data, setData] = useState<PublicGoogleReviewsResponse | null>(
    initialData !== undefined ? initialData : cachedPublicReviews
  );
  const [loading, setLoading] = useState<boolean>(
    initialData === undefined && cachedPublicReviews === null
  );
  const [loadError, setLoadError] = useState<boolean>(false);

  useEffect(() => {
    if (initialData !== undefined) return;
    let active = true;
    if (!cachedPublicReviews) {
      setLoading(true);
    }
    fetchPublicReviewsOnce().then((result) => {
      if (!active) return;
      if (!result) {
        setLoadError(true);
      } else {
        setData(result);
        setLoadError(false);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [initialData]);

  const googleMapsUrl = data?.location?.googleMapsUrl || HYPERTUNE_GOOGLE_MAPS_URL;
  const reviewsToDisplay = data?.available
    ? compact
      ? data.homepageReviews
      : data.reviews
    : [];
  const summary = data?.available ? data.summary : null;
  const hasReviews = reviewsToDisplay.length > 0;
  const skeletonCount = compact ? 3 : 4;

  return (
    <div className="space-y-6">
      {(showTitle || summary) && (
        <div className="bg-[#0b121e] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-white">
                <GoogleBadgeIcon className="w-5 h-5" />
                <span>Google Reviews</span>
              </div>

              {summary ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-3xl sm:text-4xl font-black text-white leading-none">
                    {summary.averageRating.toFixed(1)}
                  </span>
                  <div className="space-y-0.5">
                    <StarRow rating={summary.averageRating} />
                    <p className="text-xs text-slate-300">
                      Based on <strong>{summary.reviewCount}</strong>{' '}
                      {summary.reviewCount === 1 ? 'Google review' : 'Google reviews'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-xs">
                  Genuine customer reviews retrieved directly from HyperTune Garage&apos;s Google Business Profile.
                </p>
              )}

              {data?.cache?.stale && (
                <p className="text-[11px] text-slate-400">
                  Showing recently cached Google reviews while refreshing.
                </p>
              )}
            </div>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 px-4 py-2.5 rounded-xl text-xs text-cyan-400 font-bold transition-colors shrink-0"
            >
              <GoogleBadgeIcon className="w-3.5 h-3.5" />
              <span>View on Google</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {loading ? (
        <div
          className={`grid grid-cols-1 ${compact ? 'md:grid-cols-2 lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}
          aria-busy="true"
          aria-label="Loading Google reviews"
        >
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <div
              key={i}
              className="bg-[#0b121e] border border-slate-800 rounded-3xl p-6 space-y-4 animate-pulse min-h-[220px]"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-slate-800" />
                <div className="space-y-2 flex-1">
                  <div className="h-3.5 bg-slate-800 rounded w-1/3" />
                  <div className="h-2.5 bg-slate-800 rounded w-1/4" />
                </div>
              </div>
              <div className="h-3 bg-slate-800 rounded w-1/4" />
              <div className="space-y-2">
                <div className="h-3 bg-slate-800 rounded w-full" />
                <div className="h-3 bg-slate-800 rounded w-11/12" />
                <div className="h-3 bg-slate-800 rounded w-4/5" />
              </div>
            </div>
          ))}
        </div>
      ) : hasReviews ? (
        <div
          className={`grid grid-cols-1 ${compact ? 'md:grid-cols-2 lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}
        >
          {reviewsToDisplay.map((review) => (
            <GoogleReviewCard key={review.id} review={review} fallbackUrl={googleMapsUrl} />
          ))}
        </div>
      ) : (
        <div className="bg-[#0b121e] border border-slate-800 rounded-3xl p-8 text-center space-y-4">
          <div className="inline-flex items-center justify-center gap-2 text-white font-bold text-sm">
            <GoogleBadgeIcon className="w-5 h-5" />
            <span>
              {loadError
                ? 'Unable to Load Google Reviews Right Now'
                : data?.status === 'cache_expired'
                  ? 'Google Reviews Are Awaiting Refresh'
                  : !data?.available
                    ? 'Google Reviews Are Being Prepared'
                    : 'No Google Reviews Available Yet'}
            </span>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            {loadError
              ? 'Our reviews cache is temporarily unreachable. We never replace Google reviews with older static testimonials—please check all customer reviews directly on Google Maps.'
              : data?.status === 'cache_expired'
                ? 'Our cached Google reviews have expired and are awaiting refresh. You can read the latest customer reviews directly on Google Maps.'
                : !data?.available
                  ? 'We only display genuine reviews from our connected Google Business Profile. Cached reviews are not loaded yet—please read them directly on Google Maps.'
                  : 'There are currently no published Google reviews returned by our connected Google Business Profile.'}
          </p>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 font-bold text-xs transition-colors"
          >
            <span>Read Reviews on Google</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
};
