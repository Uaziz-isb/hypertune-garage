import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PageId } from '../types';
import { Breadcrumb } from '../components/Breadcrumb';
import { getCoreBreadcrumbs } from '../utils/breadcrumbs';
import { SocialFollowBar, VIDEO_TILE_W, VideoCard, VideoEmbedModal } from '../components/VideoGallerySection';
import {
  GALLERY_CATEGORY_SLUGS,
  GALLERY_VIDEO_CATEGORIES,
  type GalleryVideoCategory,
  type PublicGalleryVideo,
} from '../utils/socialVideo';

interface GalleryViewProps {
  onNavigate: (page: PageId, slug?: string) => void;
  onOpenBooking: () => void;
}

interface RailState {
  items: PublicGalleryVideo[];
  total: number;
  cursor: string | null;
  hasMore: boolean;
  status: 'idle' | 'loading' | 'ok' | 'err';
  loadingMore: boolean;
  moreErr: boolean;
  expanded: boolean;
}

const API = '/api/gallery/public/';
const PAGE_LIMIT = 12;
const EMPTY_RAIL: RailState = {
  items: [],
  total: 0,
  cursor: null,
  hasMore: false,
  status: 'idle',
  loadingMore: false,
  moreErr: false,
  expanded: false,
};

const BOX = 'bg-[#0b121e] border border-slate-800';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-cyan-400';
const TX_C = 'text-xs font-bold text-cyan-400';
const CTA_SM = 'rounded-xl bg-cyan-500 text-slate-950 text-xs font-extrabold';
const RETRY_S = 'bg-slate-800 text-cyan-400 text-xs font-bold';
const SCROLL_BTN = `w-8 h-8 rounded-xl ${BOX} text-slate-200 hover:border-cyan-500/60 hover:text-cyan-400 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors ${FOCUS}`;
const RailSkeleton = () => (
  <div className="flex overflow-hidden gap-6" aria-busy="true">
    {[0, 1, 2, 3].map((k) => (
      <div key={k} className={`${VIDEO_TILE_W} ${BOX} rounded-3xl aspect-[4/5] animate-pulse`} />
    ))}
  </div>
);

const CategoryRail: React.FC<{
  category: GalleryVideoCategory;
  count?: number;
  rail: RailState;
  eager?: boolean;
  onLoadInitial: (cat: GalleryVideoCategory) => void;
  onLoadMore: (cat: GalleryVideoCategory) => void;
  onToggleExpand: (cat: GalleryVideoCategory) => void;
  onOpen: (video: PublicGalleryVideo, cat: GalleryVideoCategory, el: HTMLElement | null) => void;
}> = ({ category, count, rail, eager, onLoadInitial, onLoadMore, onToggleExpand, onOpen }) => {
  const slug = GALLERY_CATEGORY_SLUGS[category];
  const secRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    if (rail.status !== 'idle') return;
    if (eager || typeof IntersectionObserver === 'undefined') {
      onLoadInitial(category);
      return;
    }
    const el = secRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadInitial(category);
          io.disconnect();
        }
      },
      { rootMargin: '260px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [category, eager, onLoadInitial, rail.status]);

  const syncEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const start = el.scrollLeft <= 6;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    setEdges({ start, end });
    if (rail.hasMore && !rail.loadingMore && !rail.moreErr && el.scrollWidth - (el.scrollLeft + el.clientWidth) < 280) {
      onLoadMore(category);
    }
  }, [category, onLoadMore, rail.hasMore, rail.loadingMore, rail.moreErr]);

  useEffect(() => {
    syncEdges();
  }, [rail.items.length, rail.expanded, syncEdges]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.78), behavior: 'smooth' });
  };

  const displayCount = rail.total || count || rail.items.length;

  return (
    <section
      ref={secRef}
      id={`cat-${slug}`}
      data-category-section={slug}
      aria-labelledby={`h-${slug}`}
      className="scroll-mt-44 sm:scroll-mt-48 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 id={`h-${slug}`} className="text-xl sm:text-2xl font-black text-white tracking-tight truncate">
            {category}
          </h2>
          {displayCount > 0 && (
            <span className={`${TX_C} tabular-nums`}>{displayCount}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!rail.expanded && rail.items.length > 1 && (
            <div className="hidden md:flex items-center gap-1.5">
              <button type="button" onClick={() => scrollByDir(-1)} disabled={edges.start} aria-label={`Scroll ${category} left`} className={SCROLL_BTN}>
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => scrollByDir(1)} disabled={edges.end && !rail.hasMore} aria-label={`Scroll ${category} right`} className={SCROLL_BTN}>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => onToggleExpand(category)}
            aria-expanded={rail.expanded}
            className={`px-3.5 py-1.5 rounded-xl ${BOX} hover:border-cyan-500/50 ${TX_C} transition-colors ${FOCUS}`}
          >
            {rail.expanded ? 'Show Row' : 'View All'}
          </button>
        </div>
      </div>

      {rail.status === 'idle' || rail.status === 'loading' ? (
        <RailSkeleton />
      ) : rail.status === 'err' ? (
        <div className={`${BOX} rounded-2xl p-6 flex flex-wrap items-center justify-between gap-3`}>
          <p className="text-xs text-slate-400">Couldn&apos;t load {category} videos right now.</p>
          <button type="button" onClick={() => onLoadInitial(category)} className={`px-4 py-1.5 ${CTA_SM}`}>
            Retry
          </button>
        </div>
      ) : rail.expanded ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {rail.items.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                location="gallery_page"
                onOpen={({ video: v, el }) => onOpen(v, category, el)}
              />
            ))}
          </div>
          {rail.loadingMore && (
            <p className="text-xs text-slate-400 text-center" role="status">Loading more {category} videos...</p>
          )}
          {rail.moreErr && (
            <div className="text-center">
              <button type="button" onClick={() => onLoadMore(category)} className={`px-4 py-1.5 rounded-xl ${RETRY_S} border border-slate-700`}>
                Retry loading more
              </button>
            </div>
          )}
          {rail.hasMore && !rail.loadingMore && !rail.moreErr && (
            <div className="text-center">
              <button type="button" onClick={() => onLoadMore(category)} className={`px-5 py-2 rounded-xl bg-[#0b121e] border border-cyan-500/40 ${TX_C} hover:bg-slate-900`}>
                Load More ({rail.items.length}/{displayCount})
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          ref={trackRef}
          onScroll={syncEdges}
          tabIndex={0}
          role="region"
          aria-label={`${category} videos`}
          className={`flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth overscroll-x-contain pb-2 -mx-1 px-1 ${FOCUS} rounded-2xl`}
        >
          {rail.items.map((video) => (
            <div key={video.id} className={`${VIDEO_TILE_W} snap-start flex flex-col [&>article]:h-full`}>
              <VideoCard
                video={video}
                location="gallery_page"
                onOpen={({ video: v, el }) => onOpen(v, category, el)}
              />
            </div>
          ))}
          {rail.loadingMore && (
            <div className={`w-40 shrink-0 snap-start flex items-center justify-center rounded-2xl ${BOX} text-xs text-slate-400`} role="status">
              Loading...
            </div>
          )}
          {rail.moreErr && (
            <div className={`w-44 shrink-0 snap-start flex flex-col items-center justify-center gap-2 rounded-2xl ${BOX} p-3 text-center`}>
              <span className="text-[11px] text-rose-400">Load failed</span>
              <button type="button" onClick={() => onLoadMore(category)} className={`px-3 py-1 rounded-lg ${RETRY_S}`}>
                Retry
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export const GalleryView: React.FC<GalleryViewProps> = ({ onNavigate }) => {
  const [metaState, setMetaState] = useState<'loading' | 'ok' | 'err'>('loading');
  const [cats, setCats] = useState<GalleryVideoCategory[]>([]);
  const [counts, setCounts] = useState<Partial<Record<GalleryVideoCategory, number>>>({});
  const [rails, setRails] = useState<Partial<Record<GalleryVideoCategory, RailState>>>({});
  const [activeNav, setActiveNav] = useState<'all' | GalleryVideoCategory>('all');
  const [playing, setPlaying] = useState<{ video: PublicGalleryVideo; cat: GalleryVideoCategory; el: HTMLElement | null } | null>(null);
  const inFlight = useRef(new Set<string>());
  const seenCursors = useRef<Partial<Record<GalleryVideoCategory, Set<string>>>>({});

  const loadMeta = useCallback(() => {
    setMetaState('loading');
    fetch(`${API}?limit=1`)
      .then((r) => { if (!r.ok) throw 0; return r.json(); })
      .then((d) => {
        if (!d?.success || !Array.isArray(d.categories)) throw 0;
        const ordered = Array.from(new Set<string>(d.categories)).filter((c): c is GalleryVideoCategory =>
          GALLERY_VIDEO_CATEGORIES.includes(c as GalleryVideoCategory)
        );
        setCats(ordered);
        setCounts(d.categoryCounts || {});
        setMetaState('ok');
      })
      .catch(() => setMetaState('err'));
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  const fetchPage = useCallback((cat: GalleryVideoCategory, cursor: string | null) => {
    const slug = GALLERY_CATEGORY_SLUGS[cat];
    const key = `${slug}:${cursor || 'init'}`;
    if (inFlight.current.has(key)) return;
    if (cursor) {
      const seen = seenCursors.current[cat] || new Set<string>();
      if (seen.has(cursor)) return;
      seen.add(cursor);
      seenCursors.current[cat] = seen;
    } else {
      seenCursors.current[cat] = new Set<string>();
    }
    inFlight.current.add(key);

    setRails((prev) => {
      const cur = prev[cat] || EMPTY_RAIL;
      return {
        ...prev,
        [cat]: cursor
          ? { ...cur, loadingMore: true, moreErr: false }
          : { ...cur, status: 'loading', moreErr: false },
      };
    });

    const qs = new URLSearchParams({ limit: String(PAGE_LIMIT), category: slug });
    if (cursor) qs.set('cursor', cursor);

    fetch(`${API}?${qs}`)
      .then((r) => { if (!r.ok) throw 0; return r.json(); })
      .then((d) => {
        if (!d?.success || !Array.isArray(d.items)) throw 0;
        setRails((prev) => {
          const cur = prev[cat] || EMPTY_RAIL;
          const merged = cursor
            ? [...cur.items, ...d.items.filter((v: PublicGalleryVideo) => !cur.items.some((x) => x.id === v.id))]
            : Array.from(new Map<string, PublicGalleryVideo>(d.items.map((v: PublicGalleryVideo) => [v.id, v])).values());
          return {
            ...prev,
            [cat]: {
              ...cur,
              items: merged,
              total: typeof d.total === 'number' ? d.total : merged.length,
              cursor: d.nextCursor || null,
              hasMore: Boolean(d.hasMore && d.nextCursor),
              status: 'ok',
              loadingMore: false,
              moreErr: false,
            },
          };
        });
      })
      .catch(() => {
        if (cursor) seenCursors.current[cat]?.delete(cursor);
        setRails((prev) => {
          const cur = prev[cat] || EMPTY_RAIL;
          return {
            ...prev,
            [cat]: cursor
              ? { ...cur, loadingMore: false, moreErr: true }
              : { ...cur, status: 'err', loadingMore: false },
          };
        });
      })
      .finally(() => {
        inFlight.current.delete(key);
      });
  }, []);

  const railsRef = useRef(rails);
  railsRef.current = rails;

  const loadInitial = useCallback((cat: GalleryVideoCategory) => fetchPage(cat, null), [fetchPage]);
  const loadMore = useCallback((cat: GalleryVideoCategory) => {
    const r = railsRef.current[cat];
    if (r?.hasMore && r.cursor && !r.loadingMore) fetchPage(cat, r.cursor);
  }, [fetchPage]);

  const toggleExpand = useCallback((cat: GalleryVideoCategory) => {
    const cur = railsRef.current[cat] || EMPTY_RAIL;
    const nextExpanded = !cur.expanded;
    setRails((prev) => ({ ...prev, [cat]: { ...(prev[cat] || EMPTY_RAIL), expanded: nextExpanded } }));
    if (nextExpanded && cur.status === 'idle') fetchPage(cat, null);
    else if (nextExpanded && cur.hasMore && cur.cursor && !cur.loadingMore) fetchPage(cat, cur.cursor);
  }, [fetchPage]);

  useEffect(() => {
    if (!cats.length || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (!hit) return;
        const slug = hit.target.getAttribute('data-category-section');
        const matched = cats.find((c) => GALLERY_CATEGORY_SLUGS[c] === slug);
        if (matched) setActiveNav(matched);
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );
    cats.forEach((c) => {
      const el = document.getElementById(`cat-${GALLERY_CATEGORY_SLUGS[c]}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [cats]);

  const jumpTo = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string, nav: 'all' | GalleryVideoCategory) => {
    e.preventDefault();
    setActiveNav(nav);
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeItems = playing ? (rails[playing.cat]?.items || []) : [];
  const activeIdx = playing ? activeItems.findIndex((v) => v.id === playing.video.id) : -1;
  const navCls = (on: boolean) =>
    `shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${FOCUS} ${
      on ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/25' : `${BOX} text-slate-300 hover:border-cyan-500/50 hover:text-white`
    }`;

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-16">
      {/* Standard Website Hero Banner */}
      <section className="bg-[#05080e] border-b border-slate-800 py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-transparent to-blue-500/10 opacity-50 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 mb-6 flex justify-start">
          <Breadcrumb items={getCoreBreadcrumbs('/gallery/')} onNavigate={onNavigate} />
        </div>
        <div className="max-w-7xl mx-auto space-y-4 text-center relative z-10">
          <span className="text-cyan-400 font-bold text-xs uppercase tracking-widest">
            Illustrative Service Showcase
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white">
            HyperTune Garage <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Workshop Gallery</span>
          </h1>
          <p className="text-slate-300 text-sm md:text-base max-w-3xl mx-auto leading-relaxed">
            Visual examples representing PPF, detailing, mechanical overhaul, transmission, suspension, and refinishing scopes offered at HyperTune Garage.
          </p>
        </div>
      </section>

      {/* Sticky Category Navigation */}
      {cats.length > 0 && (
        <nav
          aria-label="Gallery categories"
          className="sticky top-[96px] sm:top-[108px] md:top-[116px] z-30 bg-[#05080e]/90 backdrop-blur-md border-b border-slate-800/80"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-start md:justify-center gap-2 overflow-x-auto overscroll-x-contain">
            <a href="#gallery-categories" onClick={(e) => jumpTo(e, 'gallery-categories', 'all')} className={navCls(activeNav === 'all')}>
              All
            </a>
            {cats.map((cat) => {
              const slug = GALLERY_CATEGORY_SLUGS[cat];
              const c = counts[cat];
              return (
                <a
                  key={cat}
                  href={`#cat-${slug}`}
                  data-category-slug={slug}
                  onClick={(e) => jumpTo(e, `cat-${slug}`, cat)}
                  className={navCls(activeNav === cat)}
                >
                  {cat}{typeof c === 'number' && c > 0 ? <span className="ml-1.5 opacity-75 tabular-nums">{c}</span> : null}
                </a>
              );
            })}
          </div>
        </nav>
      )}

      {/* Vertically Stacked Category Rails */}
      <div id="gallery-categories" className="scroll-mt-44 max-w-7xl mx-auto px-3 sm:px-4 pt-8 space-y-10 sm:space-y-12">
        {metaState === 'loading' ? (
          <div className="space-y-4">
            <div className="h-6 w-48 rounded bg-slate-800 animate-pulse" />
            <RailSkeleton />
          </div>
        ) : metaState === 'err' ? (
          <div className={`${BOX} rounded-2xl p-8 text-center space-y-3`}>
            <p className="text-sm font-bold text-white">Unable to load social videos right now</p>
            <p className="text-xs text-slate-400">Please try again shortly or browse our official social profiles below.</p>
            <button type="button" onClick={loadMeta} className={`px-4 py-2 ${CTA_SM}`}>Retry</button>
          </div>
        ) : cats.length === 0 ? (
          <div className={`${BOX} rounded-2xl p-8 text-center space-y-2`}>
            <p className="text-sm font-bold text-white">No published videos yet</p>
            <p className="text-xs text-slate-400">Published reels and project videos will appear here automatically. Follow us below for updates.</p>
          </div>
        ) : (
          cats.map((cat, idx) => (
            <CategoryRail
              key={cat}
              category={cat}
              count={counts[cat]}
              rail={rails[cat] || EMPTY_RAIL}
              eager={idx < 2}
              onLoadInitial={loadInitial}
              onLoadMore={loadMore}
              onToggleExpand={toggleExpand}
              onOpen={(video, c, el) => setPlaying({ video, cat: c, el })}
            />
          ))
        )}

        <SocialFollowBar galleryLocation="gallery_page" showAdminLink />
      </div>

      <VideoEmbedModal
        video={playing?.video || null}
        location="gallery_page"
        returnFocusEl={playing?.el || null}
        onClose={() => setPlaying(null)}
        positionLabel={playing && activeIdx >= 0 ? `${activeIdx + 1} / ${activeItems.length}` : undefined}
        onPrev={playing && activeIdx > 0 ? () => setPlaying({ video: activeItems[activeIdx - 1], cat: playing.cat, el: playing.el }) : undefined}
        onNext={playing && activeIdx >= 0 && activeIdx < activeItems.length - 1 ? () => setPlaying({ video: activeItems[activeIdx + 1], cat: playing.cat, el: playing.el }) : undefined}
      />
    </div>
  );
};
