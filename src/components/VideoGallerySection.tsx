import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Play, X } from 'lucide-react';
import type { PageId } from '../types';
import {
  FALLBACK_VIDEO_THUMBNAIL,
  PLATFORM_LABELS,
  SOCIAL_PROFILES,
  isValidThumbnailUrl,
  type GalleryVideoCategory,
  type PublicGalleryVideo,
} from '../utils/socialVideo';
import {
  trackGallerySocialFollow,
  trackGalleryVideoClick,
  trackGalleryVideoError,
  trackGalleryVideoPlay,
} from '../utils/analytics';

type Loc = 'homepage' | 'gallery_page';
const EXT = { target: '_blank', rel: 'noopener noreferrer' } as const;
const CARD = 'bg-[#0b121e] border border-slate-800 rounded-3xl';
const ABS = 'absolute inset-0';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-cyan-400';
const BTN = 'px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs cursor-pointer';
const MODAL_NAV = 'inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 hover:border-cyan-500/60 hover:text-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed';
const thumbSrc = (v: PublicGalleryVideo, err: boolean) =>
  !err && !v.isPlaceholderThumbnail && isValidThumbnailUrl(v.thumbnailUrl) ? v.thumbnailUrl! : FALLBACK_VIDEO_THUMBNAIL;
const toEvt = (v: PublicGalleryVideo, location: Loc) => ({
  videoId: v.id,
  platform: v.platform,
  category: v.category,
  location,
  title: v.title,
});

export function useGalleryFeed(url: string) {
  const [items, setItems] = useState<PublicGalleryVideo[]>([]);
  const [categories, setCategories] = useState<GalleryVideoCategory[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'err'>('loading');
  useEffect(() => {
    let alive = true;
    fetch(url)
      .then((r) => { if (!r.ok) throw 0; return r.json(); })
      .then((d) => {
        if (!alive) return;
        if (d?.success && Array.isArray(d.items)) {
          setItems(d.items);
          setCategories(Array.isArray(d.categories) ? d.categories : []);
          setState('ok');
        } else setState('err');
      })
      .catch(() => alive && setState('err'));
    return () => { alive = false; };
  }, [url]);
  return { items, categories, state };
}

export function usePaginatedGalleryFeed(baseUrl: string, category: string, limit = 12) {
  const [items, setItems] = useState<PublicGalleryVideo[]>([]);
  const [categories, setCategories] = useState<GalleryVideoCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'err'>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreErr, setMoreErr] = useState(false);
  const seqRef = useRef(0);
  const inFlightRef = useRef(false);
  const seenCurRef = useRef(new Set<string>());

  const load = (nextCursor: string | null, reset: boolean) => {
    if (!reset && (inFlightRef.current || !nextCursor || seenCurRef.current.has(nextCursor))) return;
    const seq = reset ? ++seqRef.current : seqRef.current;
    inFlightRef.current = true;
    if (reset) {
      seenCurRef.current.clear();
      setState('loading');
      setMoreErr(false);
      setLoadingMore(false);
    } else {
      seenCurRef.current.add(nextCursor!);
      setLoadingMore(true);
      setMoreErr(false);
    }
    const qs = new URLSearchParams({ limit: String(limit) });
    if (category && category !== 'all') qs.set('category', category);
    if (nextCursor) qs.set('cursor', nextCursor);
    fetch(`${baseUrl}?${qs}`)
      .then((r) => { if (!r.ok) throw 0; return r.json(); })
      .then((d) => {
        if (seq !== seqRef.current) return;
        if (!d?.success || !Array.isArray(d.items)) throw 0;
        if (Array.isArray(d.categories)) setCategories(d.categories);
        setTotal(typeof d.total === 'number' ? d.total : d.items.length);
        setHasMore(Boolean(d.hasMore && d.nextCursor));
        setCursor(d.nextCursor || null);
        setItems((prev) => {
          if (reset) {
            const m = new Map<string, PublicGalleryVideo>();
            for (const v of d.items) m.set(v.id, v);
            return Array.from(m.values());
          }
          const seen = new Set(prev.map((x) => x.id));
          return [...prev, ...d.items.filter((v: PublicGalleryVideo) => !seen.has(v.id))];
        });
        setState('ok');
      })
      .catch(() => {
        if (seq !== seqRef.current) return;
        if (reset) setState('err');
        else {
          if (nextCursor) seenCurRef.current.delete(nextCursor);
          setMoreErr(true);
        }
      })
      .finally(() => {
        if (seq === seqRef.current) {
          inFlightRef.current = false;
          setLoadingMore(false);
        }
      });
  };

  useEffect(() => {
    load(null, true);
    return () => { seqRef.current += 1; inFlightRef.current = false; };
  }, [baseUrl, category, limit]);

  return {
    items,
    categories,
    total,
    hasMore,
    state,
    loadingMore,
    moreErr,
    loadMore: () => { if (hasMore && !loadingMore && !moreErr) load(cursor, false); },
    retry: () => (state === 'err' ? load(null, true) : load(cursor, false)),
  };
}

const SocialLinks: React.FC<{ loc: Loc; compact?: boolean }> = ({ loc, compact }) => (
  <div className="flex flex-wrap justify-center gap-2">
    {SOCIAL_PROFILES.map((p) => (
      <a
        key={p.platform}
        href={p.url}
        {...EXT}
        onClick={() => trackGallerySocialFollow(p.platform, loc)}
        className={compact
          ? 'px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-cyan-400 hover:bg-slate-800'
          : 'px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white flex items-center gap-1.5'}
      >
        {p.label}
        {!compact && <><span className="text-cyan-400">{p.handle}</span><ExternalLink className="w-3 h-3 text-slate-400" /></>}
      </a>
    ))}
  </div>
);

export const VideoSkeletonGrid: React.FC<{ count: number }> = ({ count }) => (
  <div className={`grid grid-cols-1 sm:grid-cols-2 ${count === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6`} aria-busy="true">
    {Array.from({ length: count }, (_, k) => <div key={k} className={`${CARD} aspect-[4/5] animate-pulse`} />)}
  </div>
);

export const VIDEO_TILE_W = 'w-[80%] sm:w-[calc((100%-1.5rem)*0.4)] lg:w-[calc((100%-3rem)*4/15)] shrink-0';

export const VideoCard: React.FC<{
  video: PublicGalleryVideo;
  location: Loc;
  onOpen: (v: { video: PublicGalleryVideo; el: HTMLElement | null }) => void;
}> = ({ video, location, onOpen }) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [imgErr, setImgErr] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const realThumb = !imgErr && !video.isPlaceholderThumbnail && isValidThumbnailUrl(video.thumbnailUrl);
  const plat = PLATFORM_LABELS[video.platform];
  const fullDesc = typeof video.description === 'string' ? video.description : '';
  const normDesc = fullDesc.replace(/\r\n?/g, '\n').trim();
  const hasDesc = Boolean(normDesc);
  const collapsedDesc = hasDesc ? normDesc.replace(/\s*\n+\s*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim() : '';
  const isLong = hasDesc && (Array.from(collapsedDesc).length > 75 || normDesc.includes('\n'));
  return (
    <article className={`${CARD} transition-colors overflow-hidden hover:border-cyan-500/50 focus-within:border-cyan-500/60 flex flex-col group`}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => { trackGalleryVideoClick(toEvt(video, location)); onOpen({ video, el: btnRef.current }); }}
        aria-label={`Play ${video.title} on ${plat}`}
        className={`relative aspect-[4/5] shrink-0 w-full overflow-hidden bg-slate-950 cursor-pointer ${FOCUS} focus-visible:outline-offset-[-2px]`}
      >
        <img
          src={thumbSrc(video, imgErr)}
          alt={realThumb ? video.title : video.category}
          width={360}
          height={450}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div className={`${ABS} bg-gradient-to-t from-[#0b121e]/80 via-transparent to-black/30`} />
        <div className="absolute top-3 inset-x-3 justify-between flex gap-2 text-[10px] font-bold">
          <span className="bg-[#05080e]/90 text-cyan-400 uppercase px-2 py-1 rounded-lg truncate">{video.category}</span>
          <span className="bg-slate-950/90 text-white px-2 py-1 rounded-lg shrink-0">{plat}</span>
        </div>
        <span className={`${ABS} flex items-center justify-center`}>
          <span className="w-14 h-14 rounded-full bg-cyan-500/95 text-slate-950 flex items-center justify-center shadow-lg transition-all group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
            <Play className="w-6 h-6 fill-slate-950 ml-0.5" />
          </span>
        </span>
      </button>
      <div className="p-4 flex-1 flex flex-col gap-1.5">
        <h3 className="font-bold text-sm line-clamp-2 text-white">{video.title}</h3>
        {hasDesc && (
          <p
            id={`vdesc-${video.id}`}
            role={isLong ? 'button' : undefined}
            tabIndex={isLong ? 0 : undefined}
            aria-expanded={isLong ? expanded : undefined}
            title={isLong ? (expanded ? 'Click to collapse' : 'Click to expand') : undefined}
            onClick={(e) => { e.stopPropagation(); if (isLong) setExpanded((v) => !v); }}
            onKeyDown={isLong ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setExpanded((v) => !v); } } : undefined}
            className={`text-xs text-slate-400 leading-snug break-words${expanded ? ' whitespace-pre-line' : ' line-clamp-2'}${isLong ? ` cursor-pointer rounded ${FOCUS} focus-visible:outline-offset-2` : ''}`}
          >
            {expanded ? fullDesc : collapsedDesc}
          </p>
        )}
      </div>
    </article>
  );
};

export const VideoEmbedModal: React.FC<{
  video: PublicGalleryVideo | null;
  location: Loc;
  returnFocusEl: HTMLElement | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  positionLabel?: string;
}> = ({ video, location, returnFocusEl, onClose, onPrev, onNext, positionLabel }) => {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const cbRef = useRef({ onClose, onPrev, onNext });
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const activeIdRef = useRef<string | null>(null);
  cbRef.current = { onClose, onPrev, onNext };
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [badThumbId, setBadThumbId] = useState<string | null>(null);
  const isGallery = location === 'gallery_page';
  const open = Boolean(video);
  const videoId = video?.id || null;
  activeIdRef.current = videoId;

  useEffect(() => {
    if (!open) {
      setStatus('loading');
      setBadThumbId(null);
      lastFocusRef.current?.focus?.();
      lastFocusRef.current = null;
      return;
    }
    lastFocusRef.current = returnFocusEl;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cbRef.current.onClose();
      else if (e.key === 'ArrowLeft' && cbRef.current.onPrev) cbRef.current.onPrev();
      else if (e.key === 'ArrowRight' && cbRef.current.onNext) cbRef.current.onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, returnFocusEl]);

  useEffect(() => {
    if (!video || !videoId) return;
    const blocked = video.embedStatus === 'embed_blocked' || !video.embedUrl;
    setStatus(blocked ? 'error' : 'loading');
    if (blocked) trackGalleryVideoError(toEvt(video, location));
    const timer = !blocked
      ? window.setTimeout(() => setStatus((s) => (s === 'loading' ? (trackGalleryVideoError(toEvt(video, location)), 'error') : s)), 9000)
      : 0;
    return () => { if (timer) window.clearTimeout(timer); };
  }, [videoId, location]);

  if (!video) return null;
  const plat = PLATFORM_LABELS[video.platform];
  const isBlocked = video.embedStatus === 'embed_blocked' || !video.embedUrl;
  const embedSrc = video.embedUrl;
  const showIframe = Boolean(embedSrc && !isBlocked && status !== 'error');
  const showOverlay = !showIframe || status === 'loading';
  const showPoster = isGallery && showOverlay;
  const origLink = (cls: string) => (
    <a href={video.originalUrl} {...EXT} className={`inline-flex items-center gap-1.5 ${cls}`}>
      Open Original Video <ExternalLink className="w-3.5 h-3.5" />
    </a>
  );
  const frameCls = video.aspect === 'portrait'
    ? 'w-full max-w-[380px] aspect-[9/16] max-h-[75vh]'
    : 'w-full max-w-3xl aspect-video';

  return (
    <div role="dialog" aria-modal="true" aria-label={video.title} className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#0b121e] border border-slate-700 rounded-3xl p-4 sm:p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-cyan-400 uppercase">{plat} · {video.category}{positionLabel ? ` · ${positionLabel}` : ''}</span>
            <h2 className="text-base sm:text-lg font-extrabold text-white truncate">{video.title}</h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close video player" className={`p-2 rounded-xl bg-slate-900 text-slate-200 hover:text-cyan-400 ${FOCUS} shrink-0`}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex justify-center">
          <div className={`relative ${frameCls} bg-slate-950 rounded-2xl overflow-hidden border border-slate-800`}>
            {showIframe && (
              <iframe
                key={video.id}
                src={embedSrc!}
                title={video.title}
                allow="encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                loading="eager"
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => { if (activeIdRef.current === video.id) { setStatus('loaded'); trackGalleryVideoPlay(toEvt(video, location)); } }}
                onError={() => { if (activeIdRef.current === video.id) { setStatus('error'); trackGalleryVideoError(toEvt(video, location)); } }}
                className={`w-full h-full border-0 transition-opacity duration-200 ${showPoster ? 'opacity-0' : 'opacity-100'}`}
              />
            )}
            {showOverlay && (
              <div className={`${ABS} flex flex-col items-center justify-center p-6 text-center gap-3`}>
                {isGallery && (
                  <>
                    <img
                      key={video.id}
                      src={thumbSrc(video, badThumbId === video.id)}
                      alt={video.title}
                      referrerPolicy="no-referrer"
                      onError={() => setBadThumbId(video.id)}
                      className={`${ABS} w-full h-full object-cover`}
                    />
                    <div className={`${ABS} ${showIframe ? 'bg-slate-950/55' : 'bg-slate-950/75'}`} />
                  </>
                )}
                <div className="relative z-10 flex flex-col items-center gap-3">
                  {!showIframe ? (
                    <>
                      <p className="text-sm font-bold text-white">Preview unavailable</p>
                      {video.embedBlockReason && <p className="text-xs text-slate-300 max-w-sm">{video.embedBlockReason}</p>}
                      {origLink(BTN)}
                    </>
                  ) : (
                    <span className="text-xs text-slate-200 font-semibold">Loading...</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        {(onPrev || onNext) && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <button type="button" onClick={onPrev} disabled={!onPrev} aria-label={`Previous video in ${video.category}`} className={MODAL_NAV}>
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button type="button" onClick={onNext} disabled={!onNext} aria-label={`Next video in ${video.category}`} className={MODAL_NAV}>
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
        {video.description && (
          <p className="text-xs text-slate-300 whitespace-pre-line break-words max-h-32 overflow-y-auto pt-2 border-t border-slate-800">{video.description}</p>
        )}
        <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400">
          <span>Hosted on {plat}.</span>
          {origLink('font-bold text-cyan-400 hover:underline')}
        </div>
      </div>
    </div>
  );
};

export const SocialFollowBar: React.FC<{ galleryLocation?: Loc; showAdminLink?: boolean }> = ({
  galleryLocation,
  showAdminLink = false,
}) => (
  <div className={`${CARD} p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5`}>
    <div className="space-y-1 text-center md:text-left">
      <h2 className="text-2xl font-black text-white">Follow HyperTune Garage</h2>
      <p className="text-sm text-slate-400">Performance • Protection • Perfection</p>
      {showAdminLink && (
        <div className="pt-2">
          <a
            href="/admin/gallery/"
            rel="nofollow"
            className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#05080e] border border-cyan-500/30 text-[11px] font-bold text-slate-300 hover:text-cyan-400 hover:border-cyan-400/70 transition-colors"
          >
            Gallery Manager
          </a>
        </div>
      )}
    </div>
    <SocialLinks loc={galleryLocation === 'homepage' ? 'homepage' : 'gallery_page'} />
  </div>
);

const SLIDE_BTN = `w-8 h-8 rounded-xl bg-[#0b121e] border border-slate-800 text-slate-200 hover:border-cyan-500/60 hover:text-cyan-400 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors ${FOCUS}`;

export const FeaturedVideosSection: React.FC<{
  onNavigate: (page: PageId, slug?: string) => void;
}> = ({ onNavigate }) => {
  const { items, state } = useGalleryFeed('/api/gallery/featured/');
  const [active, setActive] = useState<{ video: PublicGalleryVideo; el: HTMLElement | null } | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const syncEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 6,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
    });
  }, []);

  useEffect(() => {
    syncEdges();
    window.addEventListener('resize', syncEdges);
    return () => window.removeEventListener('resize', syncEdges);
  }, [items.length, syncEdges]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.78), behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="text-cyan-400 font-bold text-xs uppercase tracking-widest">Social Video Showcase</span>
          <h2 className="text-3xl font-black text-white">Inside HyperTune Garage</h2>
          <p className="text-slate-400 text-sm">Real work. Real vehicles. Real results.</p>
        </div>
        <div className="flex items-center gap-2.5">
          {state === 'ok' && items.length > 1 && (
            <div className="hidden md:flex items-center gap-1.5">
              <button type="button" onClick={() => scrollByDir(-1)} disabled={edges.start} aria-label="Scroll featured videos left" className={SLIDE_BTN}>
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => scrollByDir(1)} disabled={edges.end} aria-label="Scroll featured videos right" className={SLIDE_BTN}>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <a
            href="/gallery/"
            onClick={(e) => { e.preventDefault(); onNavigate('gallery'); }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5"
          >
            Explore All Videos <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {state === 'loading' ? (
        <div className="flex overflow-hidden gap-6" aria-busy="true">
          {[0, 1, 2, 3].map((k) => <div key={k} className={`${VIDEO_TILE_W} ${CARD} aspect-[4/5] animate-pulse`} />)}
        </div>
      ) : items.length > 0 ? (
        <div
          ref={trackRef}
          onScroll={syncEdges}
          tabIndex={0}
          role="region"
          aria-label="Featured videos"
          className={`flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth overscroll-x-contain pb-2 -mx-1 px-1 ${FOCUS} rounded-2xl`}
        >
          {items.map((v) => (
            <div key={v.id} className={`${VIDEO_TILE_W} snap-start flex flex-col [&>article]:h-full`}>
              <VideoCard video={v} location="homepage" onOpen={setActive} />
            </div>
          ))}
        </div>
      ) : (
        <div className={`${CARD} p-8 text-center space-y-3`}>
          <p className="text-sm font-bold text-white">{state === 'err' ? 'Videos temporarily unavailable' : 'Featured reels coming soon'}</p>
          <SocialLinks loc="homepage" compact />
        </div>
      )}

      <VideoEmbedModal video={active?.video || null} location="homepage" returnFocusEl={active?.el || null} onClose={() => setActive(null)} />
    </section>
  );
};
