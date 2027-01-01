import React, { useEffect, useState } from 'react';
import { X, Search, ChevronRight, Wrench, BookOpen, Award, HelpCircle } from 'lucide-react';
import { PageId } from '../types';
import { servicesData } from '../data/servicesData';
import { brandsData } from '../data/brandsData';
import { blogData } from '../data/blogData';
import { faqData } from '../data/faqData';

interface SearchModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onNavigate: (page: PageId, slug?: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, initialQuery = '', onClose, onNavigate }) => {
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    if (isOpen) setQuery(initialQuery);
  }, [isOpen, initialQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const matchedServices = q
    ? servicesData.filter(
        (s) => s.title.toLowerCase().includes(q) || s.shortDesc.toLowerCase().includes(q)
      )
    : [];

  const matchedBrands = q
    ? brandsData.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.tagline.toLowerCase().includes(q) ||
          b.modelsCovered.some((m) => m.toLowerCase().includes(q))
      )
    : [];

  const matchedBlogs = q
    ? blogData.filter(
        (b) => b.title.toLowerCase().includes(q) || b.excerpt.toLowerCase().includes(q)
      )
    : [];

  const matchedFaqs = q
    ? faqData.filter(
        (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
      )
    : [];

  const totalResults = matchedServices.length + matchedBrands.length + matchedBlogs.length + matchedFaqs.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-[#05080e]/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0b121e] border border-cyan-500/30 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
        {/* Search Bar Input */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="p-4 border-b border-cyan-500/20 flex items-center gap-3 bg-[#070c14]"
        >
          <Search className="w-5 h-5 text-cyan-400 shrink-0" aria-hidden="true" />
          <label htmlFor="modal-search-input" className="sr-only">Search HyperTune Garage</label>
          <input
            id="modal-search-input"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services (Engine overhaul, PPF, AC repair), advice, FAQs..."
            className="w-full bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="p-1 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close search" className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 text-xs">
            ESC
          </button>
        </form>

        {/* Results Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
          {!q ? (
            <div className="text-center py-8 text-slate-500 space-y-3">
              <Search className="w-10 h-10 text-slate-700 mx-auto" />
              <p className="text-sm">Type a search term above to instantly find workshop services, brand diagnostics, blog articles, and FAQs.</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs">
                <span className="text-slate-400">Popular searches:</span>
                {['Engine Overhaul', 'PPF Studio', 'Prius Battery', 'Oil Change', 'Wheel Alignment'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-2.5 py-1 rounded-lg bg-[#070c14] border border-slate-800 text-slate-300 hover:border-cyan-500 hover:text-cyan-400"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="text-center py-8 text-slate-400 space-y-2">
              <p className="font-bold text-white">No exact matches found for "{query}".</p>
              <p className="text-xs">Try searching for keywords like "BMW", "Suspension", "Oil Change", or "Battery".</p>
            </div>
          ) : (
            <>
              {/* Matched Services */}
              {matchedServices.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-cyan-400" />
                    Services ({matchedServices.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedServices.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          onClose();
                          onNavigate('service-detail', s.slug);
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-[#070c14] hover:bg-slate-900 border border-slate-800 text-left transition-colors group"
                      >
                        <div>
                          <h5 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                            {s.title}
                          </h5>
                          <p className="text-xs text-slate-400 line-clamp-1">{s.shortDesc}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Brand Specialists */}
              {matchedBrands.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-cyan-400" />
                    Brand Specialists ({matchedBrands.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedBrands.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          onClose();
                          onNavigate('brand-detail', b.slug);
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-[#070c14] hover:bg-slate-900 border border-slate-800 text-left transition-colors group"
                      >
                        <div>
                          <h5 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                            {b.name}
                          </h5>
                          <p className="text-xs text-slate-400 line-clamp-1">{b.tagline}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Blogs */}
              {matchedBlogs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                    Blog Articles ({matchedBlogs.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedBlogs.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          onClose();
                          onNavigate('blog-post', b.slug);
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-[#070c14] hover:bg-slate-900 border border-slate-800 text-left transition-colors group"
                      >
                        <div>
                          <h5 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                            {b.title}
                          </h5>
                          <p className="text-xs text-slate-400 line-clamp-1">{b.excerpt}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched FAQs */}
              {matchedFaqs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                    FAQs ({matchedFaqs.length})
                  </h4>
                  <div className="space-y-1.5">
                    {matchedFaqs.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate('faq');
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-[#070c14] hover:bg-slate-900 border border-slate-800 text-left transition-colors group"
                      >
                        <div>
                          <h5 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                            {f.question}
                          </h5>
                          <p className="text-xs text-slate-400 line-clamp-1">{f.answer}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
