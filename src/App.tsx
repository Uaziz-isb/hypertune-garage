import React, { useState, useEffect, Suspense, lazy } from 'react';
import { PageId } from './types';
import { SEOHead, markClientNavigation } from './components/SEOHead';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BackToTopButton } from './components/BackToTopButton';
import { FloatingCallButton } from './components/FloatingCallButton';
import { getRouteMetadata } from './data/metadataRegistry';
import { getCoreBreadcrumbs, buildBreadcrumbListSchema } from './utils/breadcrumbs';
import { buildAutoRepairSchema } from './utils/serviceSchema';

import { HomeView } from './views/HomeView';

// Dynamic Lazy Imports for Other Views & Modals (Ultra-Fast Shell for Deep Routes & Zero TBT)
const AboutView = lazy(() => import('./views/AboutView').then((m) => ({ default: m.AboutView })));
const ServicesView = lazy(() => import('./views/ServicesView').then((m) => ({ default: m.ServicesView })));
const ServiceDetailView = lazy(() => import('./views/ServiceDetailView').then((m) => ({ default: m.ServiceDetailView })));
const BrandsView = lazy(() => import('./views/BrandsView').then((m) => ({ default: m.BrandsView })));
const BrandDetailView = lazy(() => import('./views/BrandDetailView').then((m) => ({ default: m.BrandDetailView })));
const LocationsView = lazy(() => import('./views/LocationsView').then((m) => ({ default: m.LocationsView })));
const LocationDetailView = lazy(() => import('./views/LocationDetailView').then((m) => ({ default: m.LocationDetailView })));
const BlogView = lazy(() => import('./views/BlogView').then((m) => ({ default: m.BlogView })));
const BlogPostView = lazy(() => import('./views/BlogPostView').then((m) => ({ default: m.BlogPostView })));
const GalleryView = lazy(() => import('./views/GalleryView').then((m) => ({ default: m.GalleryView })));
const TestimonialsView = lazy(() => import('./views/TestimonialsView').then((m) => ({ default: m.TestimonialsView })));
const FAQView = lazy(() => import('./views/FAQView').then((m) => ({ default: m.FAQView })));
const ContactView = lazy(() => import('./views/ContactView').then((m) => ({ default: m.ContactView })));
const PrivacyView = lazy(() => import('./views/PrivacyView').then((m) => ({ default: m.PrivacyView })));
const TermsView = lazy(() => import('./views/TermsView').then((m) => ({ default: m.TermsView })));
const WarrantyView = lazy(() => import('./views/WarrantyView').then((m) => ({ default: m.WarrantyView })));
const SitemapView = lazy(() => import('./views/SitemapView').then((m) => ({ default: m.SitemapView })));
const BookingView = lazy(() => import('./views/BookingView').then((m) => ({ default: m.BookingView })));
const NotFoundView = lazy(() => import('./views/NotFoundView').then((m) => ({ default: m.NotFoundView })));

const SearchModal = lazy(() => import('./components/SearchModal').then((m) => ({ default: m.SearchModal })));
const MobileDrawer = lazy(() => import('./components/MobileDrawer').then((m) => ({ default: m.MobileDrawer })));

// Helper to resolve route from path and hash
function resolveWindowRoute(): { page: PageId; slug?: string } {
  if (typeof window === 'undefined') return { page: 'home' };
  const normalizedPathname = window.location.pathname.replace(/\/{2,}/g, '/');
  const pathname = normalizedPathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const hash = window.location.hash.replace(/^#+/, '').trim().toLowerCase();

  if (!pathname) {
    // Check if hash exists to smoothly migrate legacy hash URLs on homepage
    if (hash) {
      if (hash.startsWith('service-detail')) {
        const urlParams = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
        const slug = urlParams.get('slug') || undefined;
        return { page: 'service-detail', slug };
      }
      if (hash.startsWith('location-detail')) {
        const urlParams = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
        const slug = urlParams.get('slug') || undefined;
        return { page: 'location-detail', slug };
      }
      if (hash.startsWith('blog-post')) {
        const urlParams = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
        const slug = urlParams.get('slug') || undefined;
        return { page: 'blog-post', slug };
      }
      if (hash.startsWith('booking') || hash.startsWith('book-appointment')) {
        const urlParams = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
        const slug = urlParams.get('service') || urlParams.get('slug') || undefined;
        return { page: 'booking', slug };
      }
      const validPages: Record<string, PageId> = {
        about: 'about',
        services: 'services',
        locations: 'locations',
        gallery: 'gallery',
        testimonials: 'testimonials',
        faq: 'faq',
        contact: 'contact',
        'privacy-policy': 'privacy',
        'terms-conditions': 'terms',
        'warranty-specs': 'warranty',
        sitemap: 'sitemap',
        'book-appointment': 'booking',
      };
      if (validPages[hash]) {
        return { page: validPages[hash] };
      }
    }
    return { page: 'home' };
  }

  const segments = pathname.split('/');
  if (segments.length > 2) {
    return { page: 'not-found' };
  }

  const root = segments[0];
  const sub = segments[1];

  if (root === 'services') {
    return sub ? { page: 'service-detail', slug: sub } : { page: 'services' };
  }
  if (root === 'brands') {
    return sub ? { page: 'brand-detail', slug: sub } : { page: 'brands' };
  }
  if (root === 'locations') {
    return sub ? { page: 'location-detail', slug: sub } : { page: 'locations' };
  }
  if (root === 'blog') {
    return sub ? { page: 'blog-post', slug: sub } : { page: 'blog' };
  }

  // Root-only canonical pages must never accept unexpected sub-segments
  if (sub) {
    return { page: 'not-found' };
  }

  if (root === 'about') return { page: 'about' };
  if (root === 'book-appointment') {
    const urlParams = new URLSearchParams(window.location.search || '');
    const brandParam = urlParams.get('brand')?.trim();
    const serviceParam = (urlParams.get('service') || urlParams.get('slug'))?.trim();
    if (brandParam && serviceParam) {
      return { page: 'booking', slug: `brand:${brandParam}|service:${serviceParam}` };
    }
    if (brandParam) {
      return { page: 'booking', slug: `brand:${brandParam}` };
    }
    return { page: 'booking', slug: serviceParam || undefined };
  }
  if (root === 'gallery') return { page: 'gallery' };
  if (root === 'testimonials') return { page: 'testimonials' };
  if (root === 'faq') return { page: 'faq' };
  if (root === 'contact') return { page: 'contact' };
  if (root === 'privacy-policy') return { page: 'privacy' };
  if (root === 'terms-conditions') return { page: 'terms' };
  if (root === 'warranty-specs') return { page: 'warranty' };
  if (root === 'sitemap') return { page: 'sitemap' };
  if (root === '404' || root === 'not-found') return { page: 'not-found' };

  return { page: 'not-found' };
}

export function App() {
  const initialRoute = resolveWindowRoute();
  const [currentPage, setCurrentPage] = useState<PageId>(initialRoute.page);
  const [currentSlug, setCurrentSlug] = useState<string | undefined>(initialRoute.slug);

  // Convert page ID and slug to standalone separate page URL path with trailing slash
  const getPathFromRoute = (page: PageId, slug?: string): string => {
    switch (page) {
      case 'home':
        return '/';
      case 'about':
        return '/about/';
      case 'services':
        return '/services/';
      case 'service-detail':
        return slug ? `/services/${slug}/` : '/services/';
      case 'brands':
        return '/brands/';
      case 'brand-detail':
        return slug ? `/brands/${slug}/` : '/brands/';
      case 'locations':
        return '/locations/';
      case 'location-detail':
        return slug ? `/locations/${slug}/` : '/locations/';
      case 'blog':
        return '/blog/';
      case 'blog-post':
        return slug ? `/blog/${slug}/` : '/blog/';
      case 'booking': {
        if (!slug) return '/book-appointment/';
        if (slug.includes('|')) {
          const params = new URLSearchParams();
          for (const part of slug.split('|')) {
            if (part.startsWith('brand:')) params.set('brand', part.slice('brand:'.length));
            else if (part.startsWith('service:')) params.set('service', part.slice('service:'.length));
          }
          const qs = params.toString();
          return qs ? `/book-appointment/?${qs}` : '/book-appointment/';
        }
        if (slug.startsWith('brand:')) {
          const brandSlug = slug.slice('brand:'.length).trim();
          return brandSlug ? `/book-appointment/?brand=${encodeURIComponent(brandSlug)}` : '/book-appointment/';
        }
        return `/book-appointment/?service=${encodeURIComponent(slug)}`;
      }
      case 'gallery':
        return '/gallery/';
      case 'testimonials':
        return '/testimonials/';
      case 'faq':
        return '/faq/';
      case 'contact':
        return '/contact/';
      case 'privacy':
        return '/privacy-policy/';
      case 'terms':
        return '/terms-conditions/';
      case 'warranty':
        return '/warranty-specs/';
      case 'sitemap':
        return '/sitemap/';
      case 'not-found':
        return '/404/';
      default:
        return '/';
    }
  };

  // Initialize and handle back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      markClientNavigation();
      const route = resolveWindowRoute();
      setCurrentPage(route.page);
      setCurrentSlug(route.slug);
    };

    const route = resolveWindowRoute();
    // Clean up legacy hash routes on root homepage if present
    if (window.location.pathname === '/' && window.location.hash) {
      const targetPath = getPathFromRoute(route.page, route.slug);
      window.history.replaceState({ page: route.page, slug: route.slug }, '', targetPath);
    }

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Modals state
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Navigate to separate page URL cleanly using HTML5 History
  const navigateTo = (page: PageId, slug?: string) => {
    markClientNavigation();
    setCurrentPage(page);
    setCurrentSlug(slug);
    const targetPath = getPathFromRoute(page, slug);
    window.history.pushState({ page, slug }, '', targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBooking = (serviceId?: string) => {
    navigateTo('booking', serviceId);
  };

  const pagePath = getPathFromRoute(currentPage, currentPage === 'booking' ? currentSlug : undefined);
  const ownsCustomSeo =
    currentPage === 'service-detail' ||
    currentPage === 'brand-detail' ||
    currentPage === 'location-detail' ||
    currentPage === 'blog-post' ||
    currentPage === 'not-found';
  const registryMeta = getRouteMetadata(pagePath);
  const seoTitle = registryMeta?.title || 'HyperTune Garage | PPF, Detailing, Diagnostics & Tuneup';
  const seoDesc =
    registryMeta?.description ||
    'HyperTune Garage is an Automotive Workshop for PPF, Detailing, Diagnostics, Tune-up, Repair & Care Services Serving Islamabad & Rawalpindi.';

  const coreBreadcrumbs = getCoreBreadcrumbs(pagePath);
  const coreBreadcrumbSchema = buildBreadcrumbListSchema(
    coreBreadcrumbs,
    'https://hypertunegarage.pk',
    true
  );

  const coreRouteSchema =
    currentPage === 'faq'
      ? {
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
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation',
                addressLocality: 'Islamabad',
                addressRegion: 'PK-IS',
                postalCode: '44000',
                addressCountry: 'PK',
              },
            },
            {
              '@type': 'WebPage',
              '@id': 'https://hypertunegarage.pk/faq/',
              url: 'https://hypertunegarage.pk/faq/',
              name: seoTitle,
              description: seoDesc,
              publisher: {
                '@type': 'AutoRepair',
                '@id': 'https://hypertunegarage.pk/#business',
                name: 'HyperTune Garage',
                url: 'https://hypertunegarage.pk/',
              },
              isPartOf: {
                '@type': 'AutoRepair',
                '@id': 'https://hypertunegarage.pk/#business',
                name: 'HyperTune Garage',
                url: 'https://hypertunegarage.pk/',
                telephone: '+923330177717',
              },
            },
            buildBreadcrumbListSchema(coreBreadcrumbs, 'https://hypertunegarage.pk', false)!,
          ],
        }
      : coreBreadcrumbSchema
        ? [buildAutoRepairSchema(), coreBreadcrumbSchema]
        : undefined;

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col justify-between">
      {/* Dynamic SEO Tags for non-detail routes */}
      {!ownsCustomSeo && (
        <SEOHead
          title={seoTitle}
          description={seoDesc}
          canonicalUrl={registryMeta?.canonicalUrl}
          path={pagePath}
          schema={coreRouteSchema}
        />
      )}

      {/* Fixed Sticky Header Suite */}
      <div className="fixed top-0 left-0 right-0 z-40">
        <Header
          currentPage={currentPage}
          onNavigate={navigateTo}
          onOpenBooking={() => handleOpenBooking()}
          onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
        />
      </div>

      {/* Main View Router */}
      <main className="flex-grow">
        {currentPage === 'home' ? (
          <HomeView
            onNavigate={navigateTo}
            onOpenBooking={handleOpenBooking}
          />
        ) : (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center pt-28">
                <div className="w-8 h-8 border-3 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
              </div>
            }
          >
            {currentPage === 'about' && (
              <AboutView
                onNavigate={navigateTo}
                onOpenBooking={() => handleOpenBooking()}
              />
            )}
          {currentPage === 'services' && (
            <ServicesView
              onNavigate={navigateTo}
              onOpenBooking={handleOpenBooking}
            />
          )}
          {currentPage === 'service-detail' && (
            <ServiceDetailView
              slug={currentSlug}
              onNavigate={navigateTo}
              onOpenBooking={handleOpenBooking}
            />
          )}
          {currentPage === 'brands' && (
            <BrandsView
              onNavigate={navigateTo}
            />
          )}
          {currentPage === 'brand-detail' && (
            <BrandDetailView
              slug={currentSlug}
              onNavigate={navigateTo}
            />
          )}
          {currentPage === 'locations' && (
            <LocationsView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'location-detail' && (
            <LocationDetailView
              slug={currentSlug}
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'blog' && (
            <BlogView onNavigate={navigateTo} />
          )}
          {currentPage === 'blog-post' && (
            <BlogPostView
              slug={currentSlug}
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'gallery' && (
            <GalleryView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'testimonials' && (
            <TestimonialsView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'faq' && (
            <FAQView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'contact' && (
            <ContactView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'privacy' && (
            <PrivacyView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'terms' && (
            <TermsView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'warranty' && (
            <WarrantyView
              onNavigate={navigateTo}
              onOpenBooking={() => handleOpenBooking()}
            />
          )}
          {currentPage === 'sitemap' && (
            <SitemapView
              onNavigate={navigateTo}
              onOpenBooking={handleOpenBooking}
            />
          )}
          {currentPage === 'booking' && (
            <BookingView
              onNavigate={navigateTo}
              initialServiceId={currentSlug}
            />
          )}
          {currentPage === 'not-found' && (
            <NotFoundView
              onNavigate={navigateTo}
            />
          )}
        </Suspense>
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={navigateTo}
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* Floating Action Buttons */}
      <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))] z-40 flex flex-col items-end gap-3 pointer-events-none">
        <FloatingCallButton />
        <BackToTopButton />
      </div>

      {/* Overlays / Modals with Lazy Load */}
      <Suspense fallback={null}>
        {isMobileDrawerOpen && (
          <MobileDrawer
            isOpen={isMobileDrawerOpen}
            onClose={() => setIsMobileDrawerOpen(false)}
            currentPage={currentPage}
            onNavigate={navigateTo}
            onOpenBooking={() => handleOpenBooking()}
          />
        )}

        {isSearchOpen && (
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onNavigate={navigateTo}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
