import React from 'react';
import { PageId } from '../types';
import { blogData } from '../data/blogData';
import { servicesData } from '../data/servicesData';
import { images } from '../data/images';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumb } from '../components/Breadcrumb';
import { buildDetailBreadcrumbs, buildBreadcrumbListSchema } from '../utils/breadcrumbs';
import { NotFoundView } from './NotFoundView';
import { toIsoDate, toAbsoluteImageUrl } from '../utils/canonical';
import { ArrowLeft, ArrowRight, Clock, Calendar, Share2, Wrench } from 'lucide-react';

interface BlogPostProps {
  slug?: string;
  onNavigate: (page: PageId, slug?: string) => void;
  onOpenBooking: (serviceId?: string) => void;
}

export const BlogPostView: React.FC<BlogPostProps> = ({ slug, onNavigate, onOpenBooking }) => {
  const post = slug ? blogData.find((b) => b.slug === slug) : undefined;
  const [contentHtml, setContentHtml] = React.useState<string>(post?.content || '');

  React.useEffect(() => {
    if (!post) return;
    setContentHtml(post.content);
    fetch(`/articles/${post.slug}.html`)
      .then((res) => (res.ok ? res.text() : ''))
      .then((html) => html && setContentHtml(html))
      .catch(() => {});
  }, [post]);

  if (!post) {
    return <NotFoundView onNavigate={onNavigate} />;
  }

  const relatedServiceItems = (post.relatedServices || [])
    .map((relSlug) => servicesData.find((s) => s.slug === relSlug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const primaryServiceSlug = relatedServiceItems[0]?.slug;

  const postUrl = `https://hypertunegarage.pk/blog/${post.slug}/`;
  const isoDate = toIsoDate(post.publishedDate);
  const absImage = toAbsoluteImageUrl(post.featuredImage);

  const blogBreadcrumbs = buildDetailBreadcrumbs('blog', post.title, post.slug);
  const articleSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AutoRepair',
        '@id': 'https://hypertunegarage.pk/#business',
        name: 'HyperTune Garage',
        url: 'https://hypertunegarage.pk/',
        logo: {
          '@type': 'ImageObject',
          url: 'https://hypertunegarage.pk/images/hypertune_logo.webp',
        },
        telephone: '+923330177717',
      },
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        image: absImage,
        datePublished: isoDate,
        dateModified: isoDate,
        author: {
          '@type': 'Organization',
          name: post.author.name,
          url: 'https://hypertunegarage.pk/',
        },
        publisher: {
          '@type': 'AutoRepair',
          '@id': 'https://hypertunegarage.pk/#business',
          name: 'HyperTune Garage',
          url: 'https://hypertunegarage.pk/',
          logo: {
            '@type': 'ImageObject',
            url: 'https://hypertunegarage.pk/images/hypertune_logo.webp',
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': postUrl,
        },
      },
      buildBreadcrumbListSchema(blogBreadcrumbs, 'https://hypertunegarage.pk', false)!,
    ],
  };

  return (
    <div className="pt-28 sm:pt-32 md:pt-36 pb-16 space-y-12">
      <SEOHead
        title={post.seo?.title || `${post.title} | HyperTune Garage`}
        description={post.seo?.description || post.excerpt.slice(0, 155)}
        canonicalUrl={postUrl}
        path={`/blog/${post.slug}/`}
        ogImage={absImage}
        ogImageAlt={post.title}
        schema={articleSchema}
      />

      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-slate-800">
          <Breadcrumb items={blogBreadcrumbs} onNavigate={onNavigate} />

          <button
            onClick={() => onNavigate('blog')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0b121e] border border-slate-800 text-slate-300 hover:text-white font-bold text-xs"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>Back to Blog Journal</span>
          </button>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 space-y-8">
        {/* Article Header */}
        <div className="space-y-4 text-center">
          <span className="bg-cyan-950/60 text-cyan-400 font-bold text-xs uppercase px-3 py-1 rounded-full border border-cyan-500/30">
            {post.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="text-white font-bold block">{post.author.name}</span>
                <span className="text-[11px] text-cyan-400">{post.author.role}</span>
              </div>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{post.publishedDate}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{post.readTime}</span>
            </div>
          </div>
        </div>

        {/* Featured Image */}
        <div className="rounded-3xl overflow-hidden border border-slate-800 h-80 sm:h-[420px] shadow-2xl">
          <img
            src={post.featuredImage}
            alt={post.title}
            width={800}
            height={420}
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = images.heroBanner;
            }}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Article Content */}
        <div
          className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-6 [&_p]:text-justify [&_li]:text-justify"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />

        {/* Tags & Share */}
        <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400">Tags:</span>
            {post.tags.map((tag) => (
              <span key={tag} className="bg-[#0b121e] border border-slate-800 px-2.5 py-1 rounded-md text-xs text-slate-300">
                #{tag}
              </span>
            ))}
          </div>

          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: post.title, url: window.location.href });
              } else {
                navigator.clipboard.writeText(window.location.href);
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b121e] text-slate-300 font-bold text-xs hover:text-white border border-slate-800"
          >
            <Share2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Share Article</span>
          </button>
        </div>

        {/* Related Workshop Services */}
        {relatedServiceItems.length > 0 && (
          <section className="bg-[#070c14] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-cyan-400">
              Related Workshop Services
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {relatedServiceItems.map((rel) => (
                <a
                  key={rel.slug}
                  href={`/services/${rel.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('service-detail', rel.slug);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b121e] border border-slate-800 hover:border-cyan-500/40 text-xs font-bold text-slate-200 hover:text-cyan-400 transition-colors"
                >
                  <span>{rel.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Call to action */}
        <div className="bg-[#0b121e] border border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-xl">
          {post.slug === 'p0a80-hybrid-battery-repair-guide-pakistan' ? (
            <>
              <h3 className="text-xl font-black text-white">Need General OBD Fault-Code Scanning or Routine Maintenance?</h3>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">
                HyperTune Garage provides general OBD fault-code scanning and routine mechanical care in Islamabad, and does not repair, rebuild, or rebalance hybrid battery packs. Consult a qualified hybrid-battery specialist for high-voltage pack work.
              </p>
              <button
                onClick={() => onOpenBooking(primaryServiceSlug)}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-cyan-500/30"
              >
                Book General Vehicle Inspection
              </button>
            </>
          ) : (
            <>
              <h3 className="text-xl font-black text-white">Need Expert Diagnostic Care for Your Vehicle?</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Schedule a diagnostic check at our Islamabad Flagship Hub serving Islamabad &amp; Rawalpindi.
              </p>
              <button
                onClick={() => onOpenBooking(primaryServiceSlug)}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-cyan-500/30"
              >
                Book Workshop Inspection Now
              </button>
            </>
          )}
        </div>
      </article>
    </div>
  );
};
