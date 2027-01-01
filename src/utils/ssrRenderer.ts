import fs from 'fs';
import path from 'path';
import { servicesDataSSR, brandsDataSSR, locationsDataSSR, blogDataSSR, findServiceSSR } from '../data/ssrData';
import { servicesData } from '../data/servicesData';
import { brandsData, getBrandDisplayName } from '../data/brandsData';
import { locationsData } from '../data/locationsData';
import { blogData } from '../data/blogData';
import { serviceGuideMap, serviceShortLabels } from '../data/guideData';
import { HYPERTUNE_GOOGLE_MAPS_URL } from './googleReviewsSelection';
import { SOCIAL_PROFILES } from './socialVideo';
import { faqData } from '../data/faqData';
import { getRouteMetadata } from '../data/metadataRegistry';
import { normalizeCanonicalUrl, toAbsoluteImageUrl } from './canonical';
import { DEFAULT_OG_IMAGE_ALT, resolveOgImageMetadata } from './ogImageMeta';
import {
  buildAutoRepairSchema,
  buildServiceDetailSchemas,
  buildWebSiteSchema,
  buildWebPageSchema,
  buildBrandDetailSchemas,
  buildLocationDetailSchemas,
  buildBlogPostSchemas,
} from './serviceSchema';
import { getBrandServiceSlug, SERVICE_INLINE_LINKS, PRIORITY_SERVICE_LINKS } from './brandServiceLinks';
import {
  BreadcrumbItem,
  getCoreBreadcrumbs,
  buildDetailBreadcrumbs,
  buildBreadcrumbListSchema,
} from './breadcrumbs';

export { normalizeCanonicalUrl };

export interface RouteMetaInfo {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  ogImage: string;
  ogImageWidth: number;
  ogImageHeight: number;
  ogImageAlt: string;
  schemas: object[];
  isNotFound?: boolean;
  robots?: string;
}

const BASE_BUSINESS_SCHEMA = (ogImage: string, baseUrl: string = 'https://hypertunegarage.pk') =>
  buildAutoRepairSchema(ogImage, baseUrl);

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderSSRBreadcrumbHtml(items: BreadcrumbItem[]): string {
  if (!items || items.length <= 1) return '';
  return `
        <nav aria-label="Breadcrumb" style="font-size:12px;color:#94a3b8;margin-bottom:16px;text-align:left;">
          <ol style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;list-style:none;margin:0;padding:0;">
            ${items
              .map((item, idx) => {
                const isLast = idx === items.length - 1;
                const entry = isLast
                  ? `<li><span aria-current="page" style="color:#22d3ee;font-weight:600;">${escapeHtml(item.label)}</span></li>`
                  : `<li><a href="${escapeHtml(item.path)}" style="color:#94a3b8;text-decoration:none;font-weight:600;">${escapeHtml(item.label)}</a></li>`;
                const sep = isLast ? '' : `<li aria-hidden="true" style="color:#475569;">&gt;</li>`;
                return entry + sep;
              })
              .join('')}
          </ol>
        </nav>`;
}

export function getRouteMetadataAndSchema(rawPath: string, baseUrl: string): RouteMetaInfo {
  const canonicalUrl = normalizeCanonicalUrl(rawPath, baseUrl);
  let ogImage = `${baseUrl.replace(/\/+$/, '')}/images/hypertune_logo.webp`;
  let ogImageAlt = DEFAULT_OG_IMAGE_ALT;

  const collapsedPath = (rawPath.split('?')[0].split('#')[0] || '/').replace(/\/{2,}/g, '/');
  const routePath = collapsedPath.replace(/^\/+|\/+$/g, '');
  const pathParts = routePath ? routePath.split('/') : [];
  const root = pathParts[0] || '';
  const sub = pathParts[1] || '';
  const hasExtraSegments = pathParts.length > 2;
  const isDetailRoot = root === 'services' || root === 'brands' || root === 'locations' || root === 'blog';
  const isAdminGallery = root === 'admin' && sub === 'gallery' && !hasExtraSegments;

  let title = 'HyperTune Garage - Independent Automotive Workshop in Islamabad';
  let description = 'HyperTune Garage is an independent automotive workshop in Islamabad serving Islamabad and Rawalpindi. Engine overhauls, maintenance, diagnostics, and PPF.';
  let keywords = 'car workshop islamabad, auto repair rawalpindi, toyota repair islamabad, honda service rawalpindi, suzuki garage, haval specialist, byd ev service, car diagnostics, engine overhaul islamabad';
  let schemas: object[] = [BASE_BUSINESS_SCHEMA(ogImage, baseUrl)];
  let isNotFound = false;
  let robots: string | undefined;
  let resolvedBreadcrumbs: BreadcrumbItem[] = [];
  let customDetailSchemas: object[] | null = null;

  if (isAdminGallery) {
    title = 'Gallery Manager | HyperTune Garage';
    description = 'Private administrative interface for HyperTune Garage.';
    robots = 'noindex, nofollow';
    isNotFound = false;
  } else if (hasExtraSegments || (sub && !isDetailRoot)) {
    isNotFound = true;
    title = '404 - Page Not Found | HyperTune Garage Islamabad';
    description = 'The requested page could not be found. Explore HyperTune Garage automotive services, brand specialists, and workshop locations in Islamabad & Rawalpindi.';
  } else if (!root) {
    // Root Home Page
    schemas = [BASE_BUSINESS_SCHEMA(ogImage, baseUrl), buildWebSiteSchema(baseUrl)];
  } else if (root === 'services') {
    if (sub) {
      const service = findServiceSSR(sub);
      if (service) {
        const SERVICE_IMAGE_MAP: Record<string, string> = {
          'paint-protection-film-ppf': '/images/ppf_hero_banner_1787965710518.webp',
          'car-detailing': '/images/hypertune_ceramic_detailing_1787965750616.webp',
          'engine-services': '/images/hypertune_banner_engine_1787965807591.webp',
          'inspection-diagnostics': '/images/service_diagnostics_live_1787240184785.webp',
          'maintenance-servicing': '/images/hypertune_banner_dyno_1787965778539.webp',
          'brake-suspension-steering': '/images/car_suspension_brakes_1787164569835.webp',
          'transmission-drivetrain': '/images/car_transmission_gearbox_1787164584141.webp',
          'vehicle-wrap': '/images/car_vinyl_wrap_1787965685845.webp',
          'body-repair-paint': '/images/service_body_repair_paint.webp',
          'body-modification': '/images/service_body_kit_1787240237280.webp',
          'car-ac-repair': '/images/service_ac_electrical_1787240223565.webp',
          'cooling-fuel-exhaust': '/images/service_hybrid_battery_1787965698487.webp',
        };
        const serviceImage = toAbsoluteImageUrl(SERVICE_IMAGE_MAP[service.slug] || ogImage, baseUrl);
        ogImage = serviceImage;
        ogImageAlt =
          service.slug === 'maintenance-servicing'
            ? 'HyperTune Garage indoor workshop in Islamabad with a vehicle on a two-post lift beside a wheel alignment bay'
            : `${service.title} service at HyperTune Garage Islamabad`;
        title = `${service.title} in Islamabad & Rawalpindi | HyperTune Garage`;
        description = service.seo?.metaDescription || (service.shortDesc.length > 155 ? service.shortDesc.slice(0, 152).trim().replace(/[.,;:\s]+$/, '') + '...' : service.shortDesc);
        keywords = `${service.title.toLowerCase()}, car repair islamabad, ${service.subServices.join(', ')}`;
        resolvedBreadcrumbs = buildDetailBreadcrumbs('services', service.title, service.slug);
        customDetailSchemas = buildServiceDetailSchemas(
          {
            slug: service.slug,
            title: service.title,
            shortDesc: service.shortDesc,
            priceRange: service.priceRange,
            subServices: service.subServices,
            image: serviceImage,
          },
          baseUrl
        );
      } else {
        isNotFound = true;
        title = '404 - Service Not Found | HyperTune Garage Islamabad';
        description = `The requested automotive service could not be found. Explore our ${servicesDataSSR.length} core specialized repair services in Islamabad.`;
      }
    } else {
      title = 'Automotive Services & Maintenance Packages | HyperTune Garage';
      description = 'Complete automotive services catalog including PPF, ceramic detailing, engine overhaul, suspension, transmission, AC repair, and computerized wheel alignment.';
      keywords = 'car services islamabad, ppf coating rawalpindi, engine repair, transmission service';
      resolvedBreadcrumbs = getCoreBreadcrumbs('/services/');
    }
  } else if (root === 'brands') {
    if (sub) {
      const brand = brandsDataSSR.find((b) => b.slug === sub);
      const clientBrand = brandsData.find((b) => b.slug === sub);
      if (brand && clientBrand) {
        ogImage = toAbsoluteImageUrl(clientBrand.heroImage, baseUrl);
        ogImageAlt = `${brand.name} at HyperTune Garage Islamabad`;
        title = clientBrand.seo?.title || `${brand.name} | HyperTune Garage`;
        const cleanTagline = brand.tagline.replace(/\.+$/, '').trim();
        description = clientBrand.seo?.description || (cleanTagline.length <= 110
          ? `${cleanTagline} at HyperTune Garage Islamabad.`
          : (cleanTagline.length > 155 ? cleanTagline.slice(0, 152).trim().replace(/[.,;:\s]+$/, '') + '...' : cleanTagline));
        keywords = `${brand.name.toLowerCase()}, ${brand.diagnosticSoftware}, car specialist islamabad`;
        resolvedBreadcrumbs = buildDetailBreadcrumbs('brands', brand.name, brand.slug);
        customDetailSchemas = buildBrandDetailSchemas(clientBrand, baseUrl);
      } else {
        isNotFound = true;
        title = '404 - Brand Specialist Not Found | HyperTune Garage';
        description = `The requested brand specialist page could not be found. Explore our ${brandsDataSSR.length} vehicle brand specialist hubs in Islamabad & Rawalpindi.`;
      }
    } else {
      title = 'Vehicle Brand Specialists in Islamabad & Rawalpindi | HyperTune Garage';
      description = 'Independent multi-brand repair for Japanese, German, European & American brands including Toyota, Honda, BMW, Mercedes, Porsche, Haval & BYD in Islamabad.';
      keywords = 'toyota repair islamabad, honda specialist rawalpindi, suzuki maintenance, hyundai tucson repair, kia sportage service, changan workshop, haval specialist, byd ev service, lexus hybrid repair, land rover workshop islamabad';
      resolvedBreadcrumbs = getCoreBreadcrumbs('/brands/');
    }
  } else if (root === 'locations') {
    if (sub) {
      const location = locationsDataSSR.find((l) => l.slug === sub);
      const clientLocation = locationsData.find((l) => l.slug === sub);
      if (location && clientLocation) {
        ogImage = toAbsoluteImageUrl(clientLocation.image, baseUrl);
        ogImageAlt = `${location.branchName} workshop bay`;
        title = clientLocation.seo?.title || `${location.branchName} | HyperTune Garage`;
        description = clientLocation.seo?.description || clientLocation.statusNotice || `${location.branchName} - ${location.address || 'Islamabad & Rawalpindi'}`;
        keywords = `${location.branchName.toLowerCase()}, workshop islamabad, auto repair police foundation`;
        resolvedBreadcrumbs = buildDetailBreadcrumbs('locations', location.branchName, location.slug);
        customDetailSchemas = buildLocationDetailSchemas(clientLocation, baseUrl);
      } else {
        isNotFound = true;
        title = '404 - Location Not Found | HyperTune Garage';
        description = 'The requested workshop location could not be found. View our flagship facility in Islamabad Police Foundation.';
      }
    } else {
      title = 'Workshop Locations in Islamabad & Rawalpindi | HyperTune Garage';
      description = 'Discover HyperTune Garage Flagship Hub in O-9 Block E Police Foundation, Islamabad, and our upcoming Rawalpindi Hub.';
      keywords = 'workshop locations islamabad, rawalpindi car garage, police foundation sector o9';
      resolvedBreadcrumbs = getCoreBreadcrumbs('/locations/');
    }
  } else if (root === 'blog') {
    if (sub) {
      const post = blogData.find((b) => b.slug === sub) || blogDataSSR.find((b) => b.slug === sub);
      if (post) {
        title = `${post.title} | HyperTune Garage`;
        description = post.excerpt.length > 155 ? post.excerpt.slice(0, 152).trim().replace(/[.,;:\s]+$/, '') + '...' : post.excerpt;
        keywords = post.tags.join(', ');
        resolvedBreadcrumbs = buildDetailBreadcrumbs('blog', post.title, post.slug);

        const postImage = toAbsoluteImageUrl(post.featuredImage || ogImage, baseUrl);
        ogImage = postImage;
        ogImageAlt = post.title;
        customDetailSchemas = buildBlogPostSchemas(post, baseUrl);
      } else {
        isNotFound = true;
        title = '404 - Article Not Found | HyperTune Garage Blog';
        description = 'The requested technical automotive article could not be found. Browse our car care and repair guides.';
      }
    } else {
      title = 'Automotive Repair & Car Care Guides | HyperTune Garage';
      description = 'Read technical car care guides, diagnostic advice, maintenance tips, PPF comparisons and vehicle repair insights from HyperTune Garage in Islamabad.';
      keywords = 'car repair blog, p0a80 fault code guide, audi dsg repair, ppf guide pakistan, automotive maintenance islamabad';
      resolvedBreadcrumbs = getCoreBreadcrumbs('/blog/');
    }
  } else if (root === 'about') {
    title = 'About HyperTune Garage | Multi-Brand Auto Repair & PPF Studio';
    description = 'Learn about HyperTune Garage, experienced automotive technicians, our indoor PPF studio bay, and multi-system diagnostic tools in Islamabad.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/about/');
  } else if (root === 'testimonials') {
    title = 'Customer Testimonials | HyperTune Garage';
    description = 'Read selected customer testimonials and workshop feedback for HyperTune Garage in Islamabad & Rawalpindi.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/testimonials/');
  } else if (root === 'faq') {
    title = 'Frequently Asked Questions (FAQ) | HyperTune Garage';
    description = 'Find answers about PPF lifespan, ceramic coating benefits, engine overhaul warranties, repair pricing, and booking appointments in Pakistan.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/faq/');
  } else if (root === 'contact') {
    title = 'Contact Us & Book Service | HyperTune Garage Islamabad';
    description = 'Get in touch with HyperTune Garage. Call +92 333 0177717, chat on WhatsApp, or send an inquiry for vehicle repairs and PPF quotes.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/contact/');
  } else if (root === 'book-appointment') {
    title = 'Book Service Appointment Online | HyperTune Garage';
    description = 'Schedule your car diagnostic scan, PPF installation, ceramic detailing, or periodic maintenance online with instant WhatsApp confirmation.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/book-appointment/');
  } else if (root === 'privacy-policy') {
    title = 'Privacy Policy | HyperTune Garage Islamabad';
    description = 'HyperTune Garage privacy policy outlining customer data security, repair guarantees, and privacy protocols.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/privacy-policy/');
  } else if (root === 'terms-conditions') {
    title = 'Terms & Conditions | HyperTune Garage Islamabad';
    description = 'Terms of service, repair warranty coverage guidelines, and workshop service policies for HyperTune Garage Islamabad.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/terms-conditions/');
  } else if (root === 'warranty-specs') {
    title = 'Warranty & Service Terms | HyperTune Garage';
    description = 'Review HyperTune Garage warranty coverage, service terms and protection details for automotive repairs, maintenance and selected vehicle services.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/warranty-specs/');
  } else if (root === 'gallery') {
    title = 'Automotive Workshop Videos & Projects | HyperTune Garage';
    description = 'Explore real PPF installations, car detailing, diagnostics, repairs and workshop projects at HyperTune Garage in Islamabad and Rawalpindi.';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/gallery/');
  } else if (root === 'admin' && sub === 'gallery') {
    title = 'Gallery Manager | HyperTune Garage';
    description = 'Private administrative interface for HyperTune Garage.';
    robots = 'noindex, nofollow';
    isNotFound = false;
  } else if (root === 'sitemap') {
    title = 'HTML Sitemap & Complete Site Index | HyperTune Garage';
    description = `Explore the complete directory of HyperTune Garage pages, specialized services, ${brandsDataSSR.length} vehicle brand specialist hubs, workshop locations, and technical blog guides.`;
    keywords = 'hypertune garage sitemap, car workshop site index islamabad, automotive services directory';
    resolvedBreadcrumbs = getCoreBreadcrumbs('/sitemap/');
  } else {
    isNotFound = true;
    title = '404 - Page Not Found | HyperTune Garage Islamabad';
    description = 'The requested page could not be found. Explore HyperTune Garage automotive services, brand specialists, and workshop locations in Islamabad & Rawalpindi.';
  }

  const registryMeta = getRouteMetadata(rawPath);
  if (registryMeta && !isNotFound) {
    title = registryMeta.title;
    description = registryMeta.description;
  }

  if (isNotFound || isAdminGallery) {
    schemas.length = 0;
  } else if (customDetailSchemas) {
    schemas = customDetailSchemas;
  } else if (root) {
    const breadcrumbSchema = buildBreadcrumbListSchema(resolvedBreadcrumbs, baseUrl, true);
    schemas = [
      BASE_BUSINESS_SCHEMA(ogImage, baseUrl),
      buildWebPageSchema({
        url: canonicalUrl,
        name: title,
        description,
        baseUrl,
      }),
      ...(breadcrumbSchema ? [breadcrumbSchema] : []),
    ];
  }

  const resolvedOg = resolveOgImageMetadata(ogImage, ogImageAlt);

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    ogImage,
    ogImageWidth: resolvedOg.width,
    ogImageHeight: resolvedOg.height,
    ogImageAlt: resolvedOg.alt,
    schemas,
    isNotFound,
    robots,
  };
}

export function renderSSRBody(rawPath: string, _baseUrl: string): string {
  const collapsedPath = (rawPath.split('?')[0].split('#')[0] || '/').replace(/\/{2,}/g, '/');
  const routePath = collapsedPath.replace(/^\/+|\/+$/g, '');
  const pathParts = routePath ? routePath.split('/') : [];
  const root = pathParts[0] || '';
  const sub = pathParts[1] || '';
  const hasExtraSegments = pathParts.length > 2;
  const isDetailRoot = root === 'services' || root === 'brands' || root === 'locations' || root === 'blog';

  const headerHtml = `
  <header class="w-full">
    <div class="bg-[#05080e] text-slate-300 text-[11px] sm:text-xs py-1 sm:py-1.5 px-2.5 sm:px-4 border-b border-cyan-500/20">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <div class="flex items-center gap-3 sm:gap-4 min-w-0">
          <a href="tel:+923330177717" class="flex items-center gap-1 sm:gap-1.5 hover:text-cyan-400 transition-colors font-semibold shrink-0" title="Call HyperTune Garage at +92 333 0177717">
            <span>Call Now: <strong class="text-white font-extrabold tracking-wide">+92 333 0177717</strong></span>
          </a>
          <div class="hidden lg:flex items-center gap-1.5 text-slate-400 shrink-0">
            <span>Sat - Thu: 10:00 AM - 10:00 PM <strong class="text-amber-400 font-bold ml-1">(Friday Off)</strong></span>
          </div>
        </div>
        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <form role="search" action="/" method="get" class="hidden md:flex items-center gap-1 rounded-lg bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 sm:py-1 md:mr-1 focus-within:border-cyan-400 transition-colors shrink-0">
            <label for="header-site-search" class="sr-only">Search HyperTune Garage</label>
            <input id="header-site-search" name="q" type="search" placeholder="Search services, FAQs..." aria-label="Search HyperTune Garage" class="w-36 lg:w-40 xl:w-44 bg-transparent text-[11px] leading-tight text-white placeholder-slate-400 focus:outline-none" />
            <button type="submit" aria-label="Submit search" title="Search HyperTune Garage" class="p-0.5 text-slate-300 hover:text-cyan-400 transition-colors shrink-0 cursor-pointer">
              <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </button>
          </form>
          <span class="hidden sm:inline text-[11px] text-slate-400 font-semibold mr-0.5">Follow us:</span>
        </div>
      </div>
    </div>
    <nav class="bg-[#070b12]/95 backdrop-blur-sm border-b border-slate-800/80 py-2 sm:py-3 transition-all duration-300 relative z-30">
      <div class="max-w-7xl mx-auto px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-4">
        <div class="flex items-center gap-2 sm:gap-3 shrink-0">
          <a href="/" class="flex items-center gap-2.5 sm:gap-3 group focus:outline-none" title="HyperTune Garage Home">
            <span class="relative flex items-center justify-center w-[37px] h-[37px] sm:w-[52px] sm:h-[52px] rounded-xl overflow-hidden border border-slate-700/80 shadow-md shadow-sky-500/10 shrink-0 bg-black p-0">
              <img
                src="/images/hypertune_logo_small.webp"
                srcset="/images/hypertune_logo_small.webp 1x, /images/hypertune_logo.webp 2x"
                alt="HyperTune Garage Official Logo"
                width="48"
                height="48"
                loading="eager"
                decoding="async"
                class="w-full h-full object-cover object-center block rounded-[inherit]"
              />
            </span>
            <span class="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center">
              HYPER<span class="text-cyan-400">TUNE</span>
            </span>
          </a>
        </div>
        <div class="hidden xl:flex items-center gap-1 lg:gap-1.5">
          <a href="/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-white bg-slate-900 border border-cyan-500/30">Home</a>
          <a href="/services/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">Services</a>
          <a href="/brands/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">Brand Specialists</a>
          <a href="/locations/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">Locations</a>
          <a href="/gallery/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">Gallery</a>
          <a href="/testimonials/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">Testimonials</a>
          <a href="/blog/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">Blog</a>
          <a href="/about/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">About Us</a>
          <a href="/contact/" class="px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold text-slate-300 hover:text-white">Contact</a>
        </div>
        <div class="flex items-center gap-2 sm:gap-3">
          <a href="tel:+923330177717" class="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs font-bold">
            <span>+92 333 0177717</span>
          </a>
          <a href="/book-appointment/" class="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-xs sm:text-sm">
            Book Appointment
          </a>
        </div>
      </div>
    </nav>
  </header>`;

  const footerHtml = `
  <footer class="bg-[#05080e] text-slate-400 text-sm border-t border-cyan-500/20">
    <div class="bg-gradient-to-r from-[#09111e] via-[#0d1627] to-cyan-950/40 border-b border-cyan-500/20 py-12 px-4">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="space-y-1 text-center md:text-left">
          <div class="flex items-center justify-center md:justify-start gap-2 text-cyan-400 font-extrabold text-xs uppercase tracking-widest">
            <span>PERFORMANCE • PROTECTION • PERFECTION</span>
          </div>
          <h2 class="text-2xl md:text-3xl font-black text-white">
            Ready to Experience Peak Automotive Performance?
          </h2>
          <p class="text-slate-400 text-sm w-[830px] max-w-full">
            Book diagnostics, PPF, detailing, or scheduled maintenance today. Part options, itemized estimates, and service-specific warranty terms are confirmed before work begins.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <a href="/book-appointment/" class="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-cyan-500/25">
            Book Service Online
          </a>
          <a href="https://wa.me/923330177717" target="_blank" rel="noopener noreferrer" class="px-5 py-3.5 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20">
            WhatsApp Estimate
          </a>
        </div>
      </div>
    </div>
    <div class="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
      <div class="space-y-4">
        <a href="/" class="text-white font-extrabold text-lg tracking-tight inline-block">HyperTune Garage</a>
        <p class="text-slate-400 text-xs leading-relaxed max-w-sm text-justify">
          HyperTune Garage is an independent automotive workshop in Islamabad serving Toyota, Honda, Suzuki, Hyundai, Kia, Changan, Haval, MG, BYD, Lexus, and Land Rover vehicles. We provide Paint Protection Film (PPF), engine rebuilding, ceramic detailing, diagnostics, and scheduled maintenance.
        </p>
        <div class="text-xs text-slate-300 font-semibold bg-[#09101d] border border-cyan-500/20 p-3 rounded-xl max-w-sm leading-snug">
          Itemized Workshop Estimates<br />Service-Specific Written Terms
        </div>
        <div class="pt-2 flex flex-col items-start gap-3 text-xs font-semibold">
          <div class="flex items-center gap-2">
            <span class="text-slate-300">Customer Feedback:</span>
            <a href="/testimonials/" class="inline-flex items-center gap-2 text-xs font-extrabold text-white hover:text-cyan-400 transition-colors" aria-label="Google Reviews — Read Customer Testimonials"><div class="inline-flex items-center gap-2 text-xs font-extrabold text-white hover:text-cyan-400 transition-colors"><svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/></svg><span>Google Reviews</span></div></a>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-slate-300">Social Links:</span>
            <a href="https://www.tiktok.com/@hypertune.garage" target="_blank" rel="noopener noreferrer" class="px-2 py-1 rounded-lg bg-slate-900 text-slate-200 border border-slate-700 text-[11px] font-bold">TikTok</a>
            <a href="https://www.youtube.com/@HyperTuneGarage" target="_blank" rel="noopener noreferrer" class="text-slate-300 hover:text-white">YouTube</a>
            <a href="https://www.facebook.com/profile.php?id=61589327521589" target="_blank" rel="noopener noreferrer" class="text-slate-300 hover:text-white">Facebook</a>
            <a href="https://www.instagram.com/hyper.tunegarage" target="_blank" rel="noopener noreferrer" class="text-slate-300 hover:text-white">Instagram</a>
          </div>
        </div>
      </div>
      <div class="space-y-3">
        <a href="/services/" class="text-cyan-400 font-bold text-sm uppercase tracking-wider inline-block">Services Catalogue</a>
        <ul class="space-y-2 text-xs">
          ${servicesData.map((s) => `<li><a href="/services/${s.slug}/" class="text-slate-400 hover:text-cyan-400 transition-colors">${escapeHtml(s.title)}</a></li>`).join('')}
        </ul>
      </div>
      <div class="space-y-3">
        <a href="/sitemap/" class="text-cyan-400 font-bold text-sm uppercase tracking-wider inline-block">Site Map Navigation</a>
        <ul class="space-y-2 text-xs">
          <li><a href="/services/" class="text-slate-400 hover:text-cyan-400 transition-colors">Services Catalogue</a></li>
          <li><a href="/brands/" class="text-slate-400 hover:text-cyan-400 transition-colors">Brand Specialists Directory</a></li>
          <li><a href="/locations/" class="text-slate-400 hover:text-cyan-400 transition-colors">Workshop Locations</a></li>
          <li><a href="/gallery/" class="text-slate-400 hover:text-cyan-400 transition-colors">Work Gallery &amp; Restorations</a></li>
          <li><a href="/testimonials/" class="text-slate-400 hover:text-cyan-400 transition-colors">Customer Testimonials</a></li>
          <li><a href="/blog/" class="text-slate-400 hover:text-cyan-400 transition-colors">Car Care Blog &amp; Guides</a></li>
          <li><a href="/faq/" class="text-slate-400 hover:text-cyan-400 transition-colors">Frequently Asked Questions (FAQ)</a></li>
          <li><a href="/about/" class="text-slate-400 hover:text-cyan-400 transition-colors">About HyperTune Garage</a></li>
          <li><a href="/contact/" class="text-slate-400 hover:text-cyan-400 transition-colors">Contact Us</a></li>
          <li><a href="/book-appointment/" class="text-slate-400 hover:text-cyan-400 transition-colors">Book Service Appointment</a></li>
        </ul>
      </div>
      <div class="space-y-3">
        <a href="/locations/" class="text-cyan-400 font-bold text-sm uppercase tracking-wider inline-block">Workshop Locations</a>
        <div class="space-y-4 text-xs">
          <div class="space-y-2">
            <a href="/locations/islamabad-workshop/" class="font-bold text-white hover:text-cyan-400 block">Islamabad Flagship Hub</a>
            <p class="text-slate-300 leading-relaxed font-medium text-justify">
              <span class="text-slate-400 font-semibold">Address:</span> Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan
            </p>
            <div class="pt-1 flex flex-col gap-1.5">
              <a href="tel:+923330177717" class="text-cyan-400 font-bold">Contact: +92 333 0177717</a>
              <a href="mailto:info@hypertunegarage.pk" class="text-slate-300 font-medium">Email: info@hypertunegarage.pk</a>
              <span class="text-slate-300 text-[11px]">Timing: Sat - Thu: 10:00 AM - 10:00 PM</span>
              <span class="text-amber-400 font-bold text-[11px]">Friday: CLOSED (Weekly Holiday)</span>
            </div>
          </div>
          <div class="pt-3 border-t border-slate-800 space-y-1">
            <a href="/locations/rawalpindi-workshop/" class="font-bold text-white hover:text-cyan-400 block">Rawalpindi Hub (Coming Soon)</a>
            <p class="text-amber-200/80 leading-relaxed text-[11px] text-justify">
              Rawalpindi Hub — Coming Soon. Currently serving Rawalpindi customers through our Islamabad Flagship Hub. Transport assistance may be requested and is confirmed based on availability, timing and applicable arrangements.
            </p>
          </div>
        </div>
      </div>
    </div>
    <div class="bg-[#030509] border-t border-slate-900 py-6 px-4">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div class="space-y-1 text-center sm:text-left leading-relaxed">
          <p>Business operating this website: <strong class="text-slate-300 font-semibold">HyperTune Garage</strong> — an independently operated automotive workshop in Islamabad, Pakistan.</p>
          <p><a href="https://hypertunegarage.pk/" class="hover:text-cyan-400 no-underline transition-colors">Hypertunegarage.pk</a> | All Rights Reserved © 2027-28 | Developed by Umair Aziz – <a href="https://gridlockit.com/" target="_blank" rel="noopener noreferrer" class="hover:text-cyan-400 no-underline transition-colors">Gridlockit.com</a></p>
        </div>
        <div class="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2">
          <a href="/sitemap/" class="text-cyan-400 font-semibold">Site Map</a>
          <span>•</span>
          <a href="/privacy-policy/">Privacy Policy</a>
          <span>•</span>
          <a href="/terms-conditions/">Terms &amp; Conditions</a>
          <span>•</span>
          <a href="/warranty-specs/">Warranty &amp; Terms</a>
          <a href="//www.dmca.com/Protection/Status.aspx?ID=5ca8472d-289c-4e23-acff-18bd6e933b65" title="DMCA.com Protection Status" target="_blank" rel="noopener noreferrer" class="dmca-badge inline-flex items-center shrink-0 hover:opacity-90 transition-opacity"><img src="/images/dmca-protected.webp" alt="DMCA.com Protected – HyperTune Garage" width="150" height="30" loading="lazy" decoding="async" class="h-5 sm:h-6 w-auto block" /></a>
        </div>
      </div>
    </div>
  </footer>`;

  let mainContentHtml = '';

  if (hasExtraSegments || (sub && !isDetailRoot)) {
    // Reject unexpected extra segments so body matches 404 status
    mainContentHtml = '';
  } else if (root === 'services' && sub) {
    const service = findServiceSSR(sub);
    if (service) {
      const verifiedRepairWarrantySlugs = new Set([
        'engine-services',
        'brake-suspension-steering',
        'transmission-drivetrain',
        'car-ac-repair',
      ]);
      const hasVerifiedWarranty = verifiedRepairWarrantySlugs.has(service.slug);
      const isPpf = service.slug === 'paint-protection-film-ppf';
      const isMaint = service.slug === 'maintenance-servicing';
      const maintHeroAlt =
        'HyperTune Garage indoor workshop in Islamabad with a vehicle on a two-post lift beside a wheel alignment bay';
      const formatIndicative = (val: string) =>
        isPpf || isMaint ? val.replace(/\s*(?:-|to)\s*(?:PKR\s*)?/i, '–') : val;
      const clientService = servicesData.find((s) => s.slug === service.slug);
      const keywordParagraph = clientService?.seo?.keywordParagraph;
      const h = clientService?.headings;
      const relatedSsrServices = service.relatedServiceSlugs?.length
        ? service.relatedServiceSlugs
            .map((relSlug) => servicesDataSSR.find((s) => s.slug === relSlug))
            .filter((s): s is NonNullable<typeof s> => Boolean(s))
        : [];
      const bookingHref = `/book-appointment/?service=${escapeHtml(service.slug)}`;
      const ppfWhatsAppHref = `https://wa.me/923330177717?text=${encodeURIComponent(
        'Hi HyperTune Garage, I would like to enquire about Paint Protection Film (PPF).\n\nOptional details:\n- Vehicle Make & Model:\n- Vehicle Year:\n- Coverage Area / Panels:\n- Paint Status (Factory / Repainted Panels):\n- Request (Preliminary Quote or Appointment):'
      )}`;
      const maintWhatsAppHref = `https://wa.me/923330177717?text=${encodeURIComponent(
        'Hi HyperTune Garage, I would like to enquire about a Car Oil Change / Scheduled Maintenance.\n\nOptional details:\n- Make & Model:\n- Model Year:\n- Engine Type (Petrol / Hybrid / Turbo / Diesel):\n- Current Odometer (km):\n- Preferred Engine Oil / Spec (if known):\n- Requested Scope (Oil & Filter Change / Preventive Maintenance):\n- Last Service Timing or Dashboard Warnings:'
      )}`;

      mainContentHtml = `
      <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
        ${renderSSRBreadcrumbHtml(buildDetailBreadcrumbs('services', service.title, service.slug))}
        
        <span style="display:inline-block;background:rgba(6,182,212,0.1);color:#06b6d4;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:1px;margin-bottom:12px;">
          ${escapeHtml(service.category.toUpperCase())}
        </span>
        <h1 style="font-size:36px;font-weight:900;color:#ffffff;line-height:1.2;margin-bottom:16px;">
          ${escapeHtml(service.h1Heading || `${service.title} in Islamabad & Rawalpindi`)}
        </h1>
        <p style="font-size:15px;font-weight:600;color:#a5f3fc;line-height:1.6;margin-bottom:16px;max-width:900px;">
          ${escapeHtml(service.shortDesc)}
        </p>
        ${service.fullDesc.split('\n\n').map((para) => `<p style="font-size:16px;color:#94a3b8;line-height:1.6;margin-bottom:16px;max-width:900px;text-align:justify;">${escapeHtml(para)}</p>`).join('')}

        ${(isPpf || isMaint) && clientService ? `
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin:20px 0 24px 0;">
          <a href="${bookingHref}" style="background:#06b6d4;color:#030712;padding:12px 22px;border-radius:10px;font-weight:800;font-size:14px;text-decoration:none;display:inline-block;">Book Appointment For This Service</a>
          <a href="${escapeHtml(isPpf ? ppfWhatsAppHref : maintWhatsAppHref)}" target="_blank" rel="noopener noreferrer" style="background:#059669;color:#ffffff;padding:12px 22px;border-radius:10px;font-weight:800;font-size:14px;text-decoration:none;display:inline-block;">WhatsApp Inquire</a>
        </div>
        <div style="margin-bottom:28px;max-width:640px;border-radius:20px;overflow:hidden;border:1px solid rgba(6,182,212,0.3);">
          <img src="${escapeHtml(clientService.image)}"${clientService.imageSrcSet ? ` srcset="${escapeHtml(clientService.imageSrcSet)}" sizes="(max-width: 1023px) 100vw, 520px"` : ''} alt="${escapeHtml(isMaint ? maintHeroAlt : `${service.title} - HyperTune Garage Islamabad & Rawalpindi`)}" width="640" height="430" fetchpriority="high" decoding="async" style="width:100%;height:auto;max-height:430px;object-fit:cover;display:block;" />
        </div>
        ` : ''}

        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">${h?.[0] ? escapeHtml(h[0]) : (service.subServicePrices?.length ? 'Service &amp; Sub-Service Price Breakdown' : 'Included Service Packages')}</h2>
        ${service.subServicePrices?.length ? `
        <ul style="color:#cbd5e1;font-size:14px;line-height:2;padding-left:24px;margin-bottom:${isPpf || isMaint ? '10px' : '24px'};">
          ${service.subServicePrices.map((subItem) => `<li><strong>${escapeHtml(subItem.name)}</strong>: ${escapeHtml(formatIndicative(subItem.price))}</li>`).join('')}
        </ul>
        ` : `
        <ul style="color:#cbd5e1;font-size:14px;line-height:2;padding-left:24px;margin-bottom:${isPpf || isMaint ? '10px' : '24px'};">
          ${service.subServices.map((subItem) => `<li>${escapeHtml(subItem)}</li>`).join('')}
        </ul>
        `}
        ${isPpf ? `<p style="font-size:12px;color:#94a3b8;margin-bottom:24px;">Indicative range only — final estimate depends on vehicle size, selected coverage and pre-fitment paint inspection.</p>` : isMaint ? `<p style="font-size:12px;color:#94a3b8;margin-bottom:24px;">Final pricing depends on the selected package, vehicle requirements, and confirmed service scope.</p>` : ''}

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:24px;margin-bottom:32px;">
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <span style="display:block;font-size:14px;font-weight:700;color:#06b6d4;margin-bottom:8px;">${isPpf ? 'Indicative Price Range &amp; Turnaround' : isMaint ? 'Overall Preventive Car Maintenance &amp; Turnaround' : 'Estimated Pricing &amp; Turnaround'}</span>
            <p style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:4px;">${escapeHtml(formatIndicative(service.priceRange))}</p>
            <p style="font-size:13px;color:#94a3b8;">Estimated Turnaround: ${escapeHtml(service.estimatedTime)}</p>
          </div>
          ${hasVerifiedWarranty ? `
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:16px;font-weight:700;color:#06b6d4;margin-bottom:8px;">12-Month Written Parts Warranty</h3>
            <p style="font-size:15px;font-weight:800;color:#ffffff;margin-bottom:6px;">Up to 12 Months on Eligible Parts</p>
            <p style="font-size:13px;color:#cbd5e1;line-height:1.6;">Eligible replacement parts may carry a written warranty of up to 12 months, subject to the individual manufacturer&#39;s or supplier&#39;s warranty terms, component eligibility and applicable conditions. Exact coverage is confirmed on the service estimate and final invoice. Labour, consumables and unrelated components are not automatically covered.</p>
          </div>
          ` : ''}
        </div>

        ${service.symptoms && service.symptoms.length > 0 ? `
        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">${escapeHtml(h?.[1] || `When Does Your Vehicle Need ${service.title}?`)}</h2>
        <ul style="color:#cbd5e1;font-size:14px;line-height:1.8;padding-left:24px;margin-bottom:32px;">
          ${service.symptoms.map((sym) => `<li>${escapeHtml(sym)}</li>`).join('')}
        </ul>
        ` : ''}

        ${(service.keyBenefits?.length || service.whyChooseUs?.length) ? `
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:24px;margin-bottom:32px;">
          ${service.keyBenefits && service.keyBenefits.length > 0 ? `
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:12px;">${escapeHtml(h?.[2] || 'Key Engineering Benefits')}</h2>
            <ul style="color:#cbd5e1;font-size:13px;line-height:1.7;padding-left:20px;margin:0;">
              ${service.keyBenefits.map((benefit) => `<li style="margin-bottom:6px;">${escapeHtml(benefit)}</li>`).join('')}
            </ul>
          </div>
          ` : ''}
          ${service.whyChooseUs && service.whyChooseUs.length > 0 ? `
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:12px;">${escapeHtml(h?.[3] || 'Why Choose HyperTune Garage')}</h2>
            <ul style="color:#cbd5e1;font-size:13px;line-height:1.7;padding-left:20px;margin:0;">
              ${service.whyChooseUs.map((reason) => `<li style="margin-bottom:6px;">${escapeHtml(reason)}</li>`).join('')}
            </ul>
          </div>
          ` : ''}
        </div>
        ` : ''}

        ${service.processSteps && service.processSteps.length > 0 ? `
        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">${escapeHtml(h?.[4] || 'Service Workflow')}</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:16px;margin-bottom:32px;">
          ${service.processSteps.map((step, idx) => `
            <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:16px;">
              <span style="font-size:12px;font-weight:800;color:#06b6d4;">STEP 0${idx + 1}</span>
              <h3 style="font-size:16px;font-weight:700;color:#ffffff;margin:6px 0;">${escapeHtml(step.title)}</h3>
              <p style="font-size:13px;color:#94a3b8;line-height:1.5;text-align:justify;">${escapeHtml(step.desc)}</p>
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${keywordParagraph ? `
        <div style="background:#070c14;border:1px solid rgba(6,182,212,0.2);border-radius:16px;padding:24px;margin-bottom:32px;">
          <h2 style="font-size:18px;font-weight:800;color:#ffffff;margin:0 0 10px 0;">${escapeHtml(h?.[5] || 'Service Overview & Scope')}</h2>
          ${keywordParagraph.split('\n\n').map((para, idx, arr) => {
            let htmlPara = escapeHtml(para);
            const pairs = SERVICE_INLINE_LINKS[service.slug];
            if (pairs) {
              for (const [label, targetSlug] of pairs) {
                const escLabel = escapeHtml(label);
                htmlPara = htmlPara.replace(escLabel, `<a href="/services/${escapeHtml(targetSlug)}/" style="color:#22d3ee;font-weight:600;text-decoration:underline;">${escLabel}</a>`);
              }
            }
            return `<p style="font-size:14px;color:#cbd5e1;line-height:1.65;margin:${idx < arr.length - 1 ? '0 0 12px 0' : '0'};text-align:justify;">${htmlPara}</p>`;
          }).join('')}
        </div>
        ` : ''}

        ${isPpf ? `
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:24px;margin-bottom:32px;">
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;">
            <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin:0 0 10px 0;">PPF Coverage Enquiry Options</h2>
            <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0 0 14px 0;">Enquire about the protection scope that matches your vehicle and driving routes. Final panel scope, film specifications and pricing are confirmed after paint inspection—these options are enquiry topics rather than fixed packages.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(210px, 1fr));gap:12px;">
              <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:12px;"><h3 style="font-size:14px;font-weight:700;color:#ffffff;margin:0 0 4px 0;">Partial-Area Protection</h3><p style="font-size:12px;color:#94a3b8;margin:0;line-height:1.5;">Enquire about high-wear zones or targeted entry and splash areas based on daily routes.</p></div>
              <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:12px;"><h3 style="font-size:14px;font-weight:700;color:#ffffff;margin:0 0 4px 0;">Front-End Protection</h3><p style="font-size:12px;color:#94a3b8;margin:0;line-height:1.5;">Enquire about front bumper, bonnet, front fenders and side mirrors exposed to highway gravel.</p></div>
              <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:12px;"><h3 style="font-size:14px;font-weight:700;color:#ffffff;margin:0 0 4px 0;">Full-Body Protection</h3><p style="font-size:12px;color:#94a3b8;margin:0;line-height:1.5;">Enquire about full exterior painted panel protection for uniform gloss and tight urban parking.</p></div>
              <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:12px;"><h3 style="font-size:14px;font-weight:700;color:#ffffff;margin:0 0 4px 0;">Selected-Panel Protection</h3><p style="font-size:12px;color:#94a3b8;margin:0;line-height:1.5;">Enquire about protecting individual panels or replacing film on a single scuffed section.</p></div>
            </div>
          </div>
          <div style="background:#0b121e;border:1px solid rgba(6,182,212,0.2);border-radius:16px;padding:24px;">
            <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin:0 0 10px 0;">Islamabad PPF Workshop &amp; Rawalpindi Access</h2>
            <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0 0 12px 0;">Physical PPF preparation and installation take place indoors at our Islamabad workshop. We serve Rawalpindi drivers from Sector O-9 while our planned Rawalpindi Hub remains <strong style="color:#fcd34d;">Opening Soon</strong>.</p>
            <ul style="color:#cbd5e1;font-size:12px;line-height:1.8;padding-left:18px;margin:0 0 12px 0;">
              <li>Shop 1-G, Ground Floor, Central Avenue, Sector O-9 Block E Police Foundation, Islamabad 44000</li>
              <li>Saturday–Thursday, 10:00 AM–10:00 PM (Friday closed)</li>
              <li>Phone / WhatsApp: <a href="tel:+923330177717" style="color:#22d3ee;font-weight:700;text-decoration:none;">+92 333 0177717</a></li>
            </ul>
            <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:12px;font-weight:700;">
              <a href="/locations/islamabad-workshop/" style="color:#22d3ee;text-decoration:none;">Islamabad Hub Details &rarr;</a>
              <a href="/locations/rawalpindi-workshop/" style="color:#cbd5e1;text-decoration:none;">Rawalpindi Service Info &rarr;</a>
            </div>
          </div>
        </div>
        ` : ''}

        ${isMaint ? (() => {
          const isb = locationsData.find((l) => l.slug === 'islamabad-workshop');
          const rwp = locationsData.find((l) => l.slug === 'rawalpindi-workshop');
          if (!isb) return '';
          return `
        <div style="background:#0b121e;border:1px solid rgba(6,182,212,0.2);border-radius:16px;padding:24px;margin-bottom:32px;">
          <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin:0 0 10px 0;">Islamabad Maintenance Workshop &amp; Rawalpindi Access</h2>
          <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0 0 12px 0;">Scheduled oil changes and preventive maintenance take place indoors at our Islamabad workshop. We serve Rawalpindi drivers from Sector O-9 while our planned ${escapeHtml(rwp?.branchName || 'Rawalpindi Hub')} remains <strong style="color:#fcd34d;">Opening Soon</strong>.</p>
          <ul style="color:#cbd5e1;font-size:12px;line-height:1.8;padding-left:18px;margin:0 0 12px 0;">
            <li>${escapeHtml(isb.address || '')}</li>
            <li>${escapeHtml(isb.hours?.weekdays || '10:00 AM - 10:00 PM (Sat - Thu)')} &bull; Fri: ${escapeHtml(isb.hours?.friday || 'CLOSED')}</li>
            <li>Phone / WhatsApp: <a href="tel:${escapeHtml((isb.phone || '+923330177717').replace(/\s+/g, ''))}" style="color:#22d3ee;font-weight:700;text-decoration:none;">${escapeHtml(isb.phone || '+92 333 0177717')}</a></li>
          </ul>
          <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:12px;font-weight:700;">
            <a href="/locations/islamabad-workshop/" style="color:#22d3ee;text-decoration:none;">Islamabad Hub Details &rarr;</a>
            <a href="/locations/rawalpindi-workshop/" style="color:#cbd5e1;text-decoration:none;">Rawalpindi Hub (Opening Soon) &rarr;</a>
          </div>
        </div>`;
        })() : ''}

        ${service.faqs && service.faqs.length > 0 ? `
        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">${escapeHtml(service.title)} FAQs</h2>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px;">
          ${service.faqs.map((faq) => `
            <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:16px;">
              <p style="font-size:15px;font-weight:700;color:#ffffff;margin:0 0 6px 0;">${escapeHtml(faq.question)}</p>
              <p style="font-size:13px;color:#94a3b8;line-height:1.5;text-align:justify;">${escapeHtml(faq.answer)}</p>
            </div>
          `).join('')}
        </div>
        <div style="margin-bottom:32px;">
          <a href="/faq/" style="color:#06b6d4;font-size:14px;font-weight:700;text-decoration:none;">Explore all ${escapeHtml(service.title)} &amp; Workshop FAQs &rarr;</a>
        </div>
        ` : ''}

        ${(() => {
          const guide = serviceGuideMap[service.slug];
          if (!guide) return '';

          return `
          <div style="background:#070c14;border:1px solid rgba(6,182,212,0.3);border-radius:16px;padding:24px;margin-bottom:32px;">
            <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;letter-spacing:1px;display:block;margin-bottom:6px;">Featured Workshop Technical Guide</span>
            <h2 style="font-size:18px;font-weight:800;color:#ffffff;margin:0 0 8px 0;">${escapeHtml(guide.title)}</h2>
            <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin-bottom:14px;">${escapeHtml(guide.desc)}</p>
            <a href="/blog/${guide.slug}/" style="color:#06b6d4;font-size:13px;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;gap:6px;">${escapeHtml(guide.buttonText)} &rarr;</a>
          </div>`;
        })()}

        ${relatedSsrServices.length > 0 ? `
        <div style="margin-bottom:32px;">
          <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:14px;">Related Automotive Services</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:16px;">
            ${relatedSsrServices.map((rel) => `
              <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:16px;">
                <h3 style="font-size:15px;font-weight:700;color:#ffffff;margin:0 0 6px 0;">
                  <a href="/services/${escapeHtml(rel.slug)}/" style="color:#ffffff;text-decoration:none;">${escapeHtml(rel.title)}</a>
                </h3>
                <p style="font-size:12px;color:#94a3b8;line-height:1.5;margin:0 0 10px 0;">${escapeHtml(rel.shortDesc)}</p>
                <a href="/services/${escapeHtml(rel.slug)}/" style="color:#06b6d4;font-size:12px;font-weight:700;text-decoration:none;">Learn More &rarr;</a>
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}

        <div style="background:#0b121e;border:1px solid #06b6d4;border-radius:16px;padding:24px;text-align:center;">
          <p style="font-size:20px;font-weight:800;color:#ffffff;margin:0 0 8px 0;">Ready to Book Your Service?</p>
          <p style="font-size:14px;color:#94a3b8;margin-bottom:16px;">Reserve a workshop slot at HyperTune Garage Islamabad.</p>
          <a href="${bookingHref}" style="background:#06b6d4;color:#030712;padding:12px 24px;border-radius:8px;font-weight:800;text-decoration:none;display:inline-block;">Book Appointment Online</a>
        </div>
      </main>`;
    }
  } else if (root === 'brands' && sub) {
    const brand = brandsDataSSR.find((b) => b.slug === sub);
    const clientBrand = brandsData.find((b) => b.slug === sub);
    if (brand) {
      const ssrSpecializedServices = clientBrand?.specializedServices || brand.specializedServices;
      mainContentHtml = `
      <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
        ${renderSSRBreadcrumbHtml(buildDetailBreadcrumbs('brands', brand.name, brand.slug))}

        <span style="display:inline-block;background:rgba(6,182,212,0.1);color:#06b6d4;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:1px;margin-bottom:12px;">
          ${escapeHtml(brand.logoBadge)}
        </span>
        <h1 style="font-size:36px;font-weight:900;color:#ffffff;line-height:1.2;margin-bottom:16px;">
          ${escapeHtml(brand.name)}
        </h1>
        <p style="font-size:16px;color:#94a3b8;line-height:1.6;margin-bottom:24px;max-width:900px;text-align:justify;">
          ${escapeHtml(brand.overview)}
        </p>

        <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;margin-bottom:32px;">
          <h3 style="font-size:14px;font-weight:700;color:#06b6d4;margin-bottom:6px;">Diagnostic Rig &amp; Scanner Systems</h3>
          <p style="font-size:15px;color:#ffffff;font-family:monospace;">${escapeHtml(brand.diagnosticSoftware)}</p>
        </div>

        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">Models Serviced &amp; Repaired</h2>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:32px;">
          ${brand.modelsCovered.map((m) => `
            <span style="background:#0b121e;border:1px solid #1e293b;color:#cbd5e1;padding:6px 14px;border-radius:8px;font-size:13px;">${escapeHtml(m)}</span>
          `).join('')}
        </div>

        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">Specialized Engineering Services</h2>
        <ul style="color:#cbd5e1;font-size:14px;line-height:2;padding-left:24px;margin-bottom:32px;">
          ${ssrSpecializedServices.map((s) => {
            const targetSlug = getBrandServiceSlug(s);
            return targetSlug
              ? `<li><a href="/services/${escapeHtml(targetSlug)}/" style="color:#cbd5e1;text-decoration:underline;text-decoration-color:rgba(6,182,212,0.5);">${escapeHtml(s)}</a></li>`
              : `<li>${escapeHtml(s)}</li>`;
          }).join('')}
        </ul>

        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">Common Issues &amp; Technical Repair Solutions</h2>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:32px;">
          ${brand.commonIssuesAndFixes.map((item) => `
            <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:16px;">
              <h3 style="font-size:15px;font-weight:700;color:#f87171;margin-bottom:6px;">⚠️ ${escapeHtml(item.issue)}</h3>
              <p style="font-size:13px;color:#cbd5e1;line-height:1.5;text-align:justify;"><strong>HyperTune Fix:</strong> ${escapeHtml(item.solution)}</p>
            </div>
          `).join('')}
        </div>

        ${brand.faqs && brand.faqs.length > 0 ? `
        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">Frequently Asked Questions (${escapeHtml(brand.name.split(' ')[0])})</h2>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px;">
          ${brand.faqs.map((faq) => `
            <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:16px;">
              <h3 style="font-size:15px;font-weight:700;color:#ffffff;margin-bottom:6px;">${escapeHtml(faq.question)}</h3>
              <p style="font-size:13px;color:#94a3b8;line-height:1.5;text-align:justify;">${escapeHtml(faq.answer)}</p>
            </div>
          `).join('')}
        </div>
        <div style="margin-bottom:32px;">
          <a href="/faq/" style="color:#06b6d4;font-size:14px;font-weight:700;text-decoration:none;">Explore all ${escapeHtml(brand.name.split(' ')[0])} &amp; Workshop FAQs &rarr;</a>
        </div>
        ` : ''}

        <div style="background:#0b121e;border:1px solid #06b6d4;border-radius:16px;padding:24px;text-align:center;">
          <h3 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:8px;">Schedule ${escapeHtml(brand.name.split(' ')[0])} Service</h3>
          <p style="font-size:14px;color:#94a3b8;margin-bottom:16px;">Book your appointment with our experienced technicians.</p>
          <a href="/book-appointment/" style="background:#06b6d4;color:#030712;padding:12px 24px;border-radius:8px;font-weight:800;text-decoration:none;display:inline-block;">Book Specialist Slot</a>
        </div>
      </main>`;
    }
  } else if (root === 'locations' && sub) {
    const location = locationsDataSSR.find((l) => l.slug === sub);
    if (location) {
      mainContentHtml = `
      <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
        ${renderSSRBreadcrumbHtml(buildDetailBreadcrumbs('locations', location.branchName, location.slug))}

        <h1 style="font-size:36px;font-weight:900;color:#ffffff;line-height:1.2;margin-bottom:16px;">
          ${escapeHtml(location.branchName)}
        </h1>
        ${location.isOperational ? `
        <p style="font-size:16px;color:#94a3b8;line-height:1.6;margin-bottom:24px;max-width:900px;">
          ${escapeHtml(location.address || '')}
        </p>
        ` : `
        <div style="background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.3);border-radius:12px;padding:16px;margin-bottom:24px;max-width:900px;">
          <p style="font-size:14px;font-weight:700;color:#fcd34d;margin:0 0 8px 0;">Upcoming Facility Announcement — Opening Soon</p>
          <p style="font-size:14px;color:#fde68a;line-height:1.6;margin:0 0 8px 0;">${escapeHtml(location.statusNotice || 'Rawalpindi Hub — Coming Soon. Currently serving Rawalpindi customers through our Islamabad Flagship Hub.')}</p>
          <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0;">All services for Rawalpindi drivers are currently performed at our operational <a href="/locations/islamabad-workshop/" style="color:#22d3ee;font-weight:700;text-decoration:underline;">Islamabad Flagship Hub (Sector O-9)</a> while our Rawalpindi facility remains under development.</p>
        </div>
        `}

        <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;margin-bottom:32px;">
          <h3 style="font-size:16px;font-weight:700;color:#06b6d4;margin-bottom:8px;">Contact &amp; Bookings</h3>
          <p style="font-size:18px;font-weight:800;color:#ffffff;margin-bottom:8px;">📞 ${escapeHtml(location.phone || '+92 333 0177717')}</p>
          <a href="https://wa.me/${location.whatsapp || '923330177717'}" target="_blank" rel="noopener noreferrer" style="color:#06b6d4;text-decoration:none;font-weight:700;">Chat on WhatsApp &rarr;</a>
        </div>

        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">${location.isOperational ? 'Facility Specs &amp; Workshop Amenities' : 'Planned Specifications &amp; Capabilities'}</h2>
        <ul style="color:#cbd5e1;font-size:14px;line-height:2;padding-left:24px;margin-bottom:32px;">
          ${(location.workshopSpecs || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>

        <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:12px;">${location.isOperational ? 'Core Services Available at Sector O-9 Islamabad' : 'Services Available via Our Islamabad Flagship Hub'}</h2>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:32px;">
          ${PRIORITY_SERVICE_LINKS.map(([label, sSlug]) => `<a href="/services/${escapeHtml(sSlug)}/" style="background:#0b121e;border:1px solid #1e293b;color:#22d3ee;padding:8px 14px;border-radius:10px;font-size:13px;font-weight:700;text-decoration:none;">${escapeHtml(label)}</a>`).join('')}
        </div>
      </main>`;
    }
  } else if (root === 'blog' && sub) {
    const post = blogData.find((b) => b.slug === sub) || blogDataSSR.find((b) => b.slug === sub);
    if (post) {
      let articleBody = '';
      const staticArticlePath = path.join(process.cwd(), 'public', 'articles', `${post.slug}.html`);
      if (fs.existsSync(staticArticlePath)) {
        articleBody = fs.readFileSync(staticArticlePath, 'utf-8');
      } else {
        articleBody = post.content.split('\n\n').map((para) => {
          if (para.startsWith('## ')) {
            return `<h2 style="font-size:22px;font-weight:800;color:#ffffff;margin:24px 0 12px;">${escapeHtml(para.replace('## ', ''))}</h2>`;
          }
          if (para.startsWith('### ')) {
            return `<h3 style="font-size:18px;font-weight:700;color:#ffffff;margin:20px 0 8px;">${escapeHtml(para.replace('### ', ''))}</h3>`;
          }
          if (para.startsWith('- ')) {
            const items = para.split('\n').map((item) => {
              const text = escapeHtml(item.replace('- ', ''))
                .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#06b6d4;text-decoration:none;">$1</a>');
              return `<li>${text}</li>`;
            }).join('');
            return `<ul style="padding-left:20px;margin-bottom:16px;">${items}</ul>`;
          }
          const renderedPara = escapeHtml(para)
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#06b6d4;text-decoration:none;">$1</a>');
          return `<p style="margin-bottom:16px;">${renderedPara}</p>`;
        }).join('');
      }

      const clientPost = blogData.find((b) => b.slug === post.slug);
      const blogRelatedServices = (clientPost?.relatedServices || [])
        .map((relSlug) => servicesData.find((s) => s.slug === relSlug))
        .filter((s): s is NonNullable<typeof s> => Boolean(s));
      const primaryServiceSlug = blogRelatedServices[0]?.slug;
      const blogBookingHref = primaryServiceSlug
        ? `/book-appointment/?service=${escapeHtml(primaryServiceSlug)}`
        : '/book-appointment/';

      mainContentHtml = `
      <main id="blog-post-content" style="max-width:900px;margin:32px auto;padding:0 16px;">
        ${renderSSRBreadcrumbHtml(buildDetailBreadcrumbs('blog', post.title, post.slug))}

        <h1 style="font-size:32px;font-weight:900;color:#ffffff;line-height:1.2;margin-bottom:12px;">
          ${escapeHtml(post.title)}
        </h1>

        <div style="font-size:13px;color:#64748b;margin-bottom:24px;display:flex;gap:16px;flex-wrap:wrap;">
          <span>By ${escapeHtml(post.author.name)} (${escapeHtml(post.author.role)})</span>
          <span>📅 ${escapeHtml(post.publishedDate)}</span>
          <span>⏱️ ${escapeHtml(post.readTime)}</span>
        </div>

        <div style="font-size:16px;color:#cbd5e1;line-height:1.8;margin-bottom:32px;">
          <p style="font-size:18px;font-weight:600;color:#06b6d4;margin-bottom:24px;">
            ${escapeHtml(post.excerpt)}
          </p>
          ${articleBody}
        </div>

        ${blogRelatedServices.length > 0 ? `
        <div style="background:#070c14;border:1px solid #1e293b;border-radius:16px;padding:20px 24px;margin-bottom:24px;">
          <h2 style="font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#22d3ee;margin:0 0 12px 0;">Related Workshop Services</h2>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            ${blogRelatedServices.map((rel) => `<a href="/services/${escapeHtml(rel.slug)}/" style="background:#0b121e;border:1px solid #1e293b;color:#e2e8f0;padding:8px 14px;border-radius:10px;font-size:12px;font-weight:700;text-decoration:none;display:inline-block;">${escapeHtml(rel.title)} &rarr;</a>`).join('')}
          </div>
        </div>
        ` : ''}

        <div style="background:#070c14;border:1px solid #06b6d4;border-radius:16px;padding:24px;text-align:center;">
          <h3 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:8px;">${post.slug === 'p0a80-hybrid-battery-repair-guide-pakistan' ? 'Need General OBD Fault-Code Scanning or Routine Maintenance?' : (post.category.includes('PPF') || post.category.includes('Paint') ? 'Need Expert Paint Protection Advice?' : 'Need Expert Diagnostic Help?')}</h3>
          <p style="font-size:14px;color:#94a3b8;margin-bottom:16px;">${post.slug === 'p0a80-hybrid-battery-repair-guide-pakistan' ? 'HyperTune Garage provides general OBD fault-code scanning and routine mechanical care in Islamabad, and does not repair, rebuild, or rebalance hybrid battery packs. Consult a qualified hybrid-battery specialist for high-voltage pack work.' : (post.category.includes('PPF') || post.category.includes('Paint') ? 'Schedule an in-person paint inspection and thickness check at HyperTune Garage Islamabad.' : 'Schedule a live scanner evaluation at HyperTune Garage Islamabad.')}</p>
          <a href="${blogBookingHref}" style="background:#06b6d4;color:#030712;padding:12px 24px;border-radius:8px;font-weight:800;text-decoration:none;display:inline-block;">${post.slug === 'p0a80-hybrid-battery-repair-guide-pakistan' ? 'Book General Vehicle Inspection' : (post.category.includes('PPF') || post.category.includes('Paint') ? 'Book Paint Protection Consultation' : 'Book Diagnostic Scan')}</a>
        </div>
      </main>`;
    }
  } else if (root === 'services') {
    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/services/'))}
      <h1 class="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 text-center mb-3">
        Automotive Services &amp; Specializations
      </h1>
      <p style="font-size:16px;color:#94a3b8;text-align:center;max-width:800px;margin:0 auto 40px;line-height:1.6;">
        HyperTune Garage delivers PPF, Ceramic Coating, Car Detailing, Vehicle Diagnostics, Engine Tune-up, Auto Repair &amp; Maintenance Services across Islamabad &amp; Rawalpindi. Experienced technicians handle every job with multi-system diagnostics and vehicle-matched parts.
      </p>

      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:24px;">
        ${servicesDataSSR.map((s) => `
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;letter-spacing:1px;">${escapeHtml(s.category)}</span>
              <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin:8px 0 12px;">${escapeHtml(s.title)}</h2>
              ${s.slug === 'maintenance-servicing' && s.subServicePrices?.length ? `
              <ul style="font-size:12px;color:#cbd5e1;padding-left:18px;margin:0 0 12px 0;line-height:1.7;">
                ${s.subServicePrices.map((sub) => `<li><strong>${escapeHtml(sub.name)}:</strong> <span style="color:#06b6d4;">${escapeHtml(sub.price.replace(/\s*(?:-|to)\s*(?:PKR\s*)?/i, '–'))}</span></li>`).join('')}
              </ul>` : ''}
              <p style="font-size:14px;color:#94a3b8;line-height:1.6;margin-bottom:16px;text-align:justify;">${escapeHtml(s.shortDesc)}</p>
              <div style="font-size:13px;color:#cbd5e1;margin-bottom:16px;">
                <strong>Est Range:</strong> <span style="color:#06b6d4;">${escapeHtml(s.slug === 'maintenance-servicing' ? s.priceRange.replace(/\s*(?:-|to)\s*(?:PKR\s*)?/i, '–') : s.priceRange)}</span>
              </div>
            </div>
            <a href="/services/${s.slug}/" style="background:#06b6d4;color:#030712;padding:10px 16px;border-radius:8px;font-weight:800;text-decoration:none;text-align:center;display:block;">
              View Technical Specs &rarr;
            </a>
          </div>
        `).join('')}
      </div>

      <!-- Interactive Cost Estimator -->
      ${(() => {
        const defaultService = servicesDataSSR.find((s) => s.slug === 'engine-services') || servicesDataSSR[0];
        return `
      <section style="margin-top:48px;">
        <div class="bg-[#0b121e] border border-cyan-500/20 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          <div>
            <h2 class="text-xl font-bold text-white">Instant Repair &amp; Maintenance Cost Estimator</h2>
            <p class="text-xs text-slate-400">Select your vehicle make and service to check estimated repair costs.</p>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-6 space-y-4">
              <p class="text-xs font-bold text-slate-300 uppercase tracking-wider">1. Select Vehicle Make</p>
              <p class="text-xs text-slate-400 leading-relaxed">${brandsDataSSR.map((b) => escapeHtml(getBrandDisplayName(b.name))).join(', ')}</p>
              <p class="text-xs font-bold text-slate-300 uppercase tracking-wider">2. Select Required Service</p>
              <ul class="space-y-1 text-xs text-slate-300">
                ${servicesDataSSR.map((s) => `<li class="flex items-center justify-between"><span>${escapeHtml(s.title)}</span><span class="text-cyan-400">${escapeHtml(s.priceRange.replace(/\s*-\s*PKR\s*/i, '–'))}</span></li>`).join('')}
              </ul>
            </div>
            <div class="lg:col-span-6 bg-[#070c14] border border-cyan-500/20 rounded-2xl p-6 space-y-3">
              <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span class="text-[11px] font-bold text-cyan-400 uppercase tracking-widest">Estimated Repair Cost</span>
                  <p class="text-lg font-black text-white">${escapeHtml(defaultService.title)}</p>
                  <p class="text-xs text-cyan-400 font-semibold">Vehicle: Toyota</p>
                </div>
                <div class="text-right">
                  <span class="text-xs text-slate-400 block">Indicative Price Range</span>
                  <span class="text-lg md:text-xl font-black text-cyan-400">${escapeHtml(defaultService.priceRange.replace(/\s*-\s*PKR\s*/i, '–'))}</span>
                </div>
              </div>
              <p class="text-xs text-slate-300">Estimated Time Required: <strong class="text-white">${escapeHtml(defaultService.estimatedTime)}</strong></p>
              <p class="text-xs text-slate-300">Service Terms: <strong class="text-white">Confirmed in writing per job</strong></p>
              <p class="text-xs text-slate-300">Parts &amp; Materials: <strong class="text-white">Options confirmed on final quote</strong></p>
              ${defaultService.subServicePrices && defaultService.subServicePrices.length > 0 ? `
              <div class="pt-3 border-t border-slate-800 space-y-1.5">
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sub-Service Price List:</span>
                ${defaultService.subServicePrices.map((sub) => `<div class="flex items-center justify-between text-[11px] bg-[#0b121e] px-2.5 py-1 rounded-lg border border-slate-800"><span class="text-slate-300 font-semibold">${escapeHtml(sub.name)}</span><span class="text-cyan-400 font-bold">${escapeHtml(sub.price)}</span></div>`).join('')}
              </div>` : ''}
              <a href="/book-appointment/" class="inline-block py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs">Book Service Appointment for this Estimate</a>
              <p class="text-[11px] text-slate-400 text-center italic pt-2 border-t border-slate-800">* Indicative price range only — final estimate depends on vehicle size, selected coverage and workshop inspection.</p>
            </div>
          </div>
        </div>
      </section>`;
      })()}
    </main>`;
  } else if (root === 'brands') {
    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/brands/'))}
      <h1 style="font-size:36px;font-weight:900;color:#ffffff;text-align:center;margin-bottom:12px;">
        Vehicle Brand Specialists in Islamabad &amp; Rawalpindi
      </h1>
      <p style="font-size:16px;color:#94a3b8;text-align:center;max-width:800px;margin:0 auto 40px;line-height:1.6;">
        Multi-brand computerized diagnostic scanners, specialized mechanical toolsets, and vehicle-matched OEM or Tier-1 parts.
      </p>

      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:24px;">
        ${brandsDataSSR.map((b) => `
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;letter-spacing:1px;">${escapeHtml(b.logoBadge)}</span>
              <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin:8px 0 12px;text-align:left;">${escapeHtml(b.name)}</h2>
              <p style="font-size:14px;color:#94a3b8;line-height:1.6;margin-bottom:16px;text-align:justify;">${escapeHtml(b.tagline)}</p>
              <p style="font-size:12px;color:#06b6d4;font-family:monospace;margin-bottom:16px;text-align:left;">${escapeHtml(b.diagnosticSoftware)}</p>
            </div>
            <a href="/brands/${b.slug}/" style="background:#06b6d4;color:#030712;padding:10px 16px;border-radius:8px;font-weight:800;text-decoration:none;text-align:center;display:block;">
              Explore ${escapeHtml(b.name.split(' ')[0])} Hub &rarr;
            </a>
          </div>
        `).join('')}
      </div>
    </main>`;
  } else if (root === 'locations') {
    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/locations/'))}
      <h1 style="font-size:36px;font-weight:900;color:#ffffff;text-align:center;margin-bottom:12px;">
        HyperTune Garage Workshop Locations
      </h1>
      <p style="font-size:16px;color:#94a3b8;text-align:center;max-width:800px;margin:0 auto 40px;line-height:1.6;">
        Visit HyperTune Garage - Islamabad Flagship Hub or view updates on our upcoming Rawalpindi Hub.
      </p>

      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:24px;">
        ${locationsDataSSR.map((l) => `
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;">
            <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:12px;">${escapeHtml(l.branchName)}</h2>
            <p style="font-size:14px;color:#cbd5e1;line-height:1.6;margin-bottom:12px;">${escapeHtml(l.address || '')}</p>
            <p style="font-size:14px;color:#06b6d4;margin-bottom:16px;"><strong>Phone:</strong> ${escapeHtml(l.phone || '+92 333 0177717')}</p>
            ${l.workshopSpecs && l.workshopSpecs.length > 0 ? `
            <h3 style="font-size:14px;font-weight:700;color:#ffffff;margin-bottom:8px;">Workshop Specs:</h3>
            <ul style="color:#94a3b8;font-size:13px;line-height:1.6;padding-left:20px;margin-bottom:16px;">
              ${l.workshopSpecs.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ul>
            ` : ''}
            <a href="/locations/${l.slug}/" style="color:#06b6d4;font-weight:700;text-decoration:none;font-size:14px;">View Location Details &rarr;</a>
          </div>
        `).join('')}
      </div>
    </main>`;
  } else if (root === 'blog') {
    const serviceGuidesSSR = servicesDataSSR
      .map((s) => {
        const guide = serviceGuideMap[s.slug];
        if (!guide) return null;
        return { service: s, guide };
      })
      .filter((item): item is { service: typeof servicesDataSSR[0]; guide: (typeof serviceGuideMap)[string] } => item !== null);

    const serviceGuideSlugsSSR = new Set(Object.values(serviceGuideMap).map((g) => g.slug));
    const blogArticlesListingSSR = blogDataSSR.filter((b) => !serviceGuideSlugsSSR.has(b.slug));

    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/blog/'))}
      <div style="text-align:center;margin-bottom:48px;">
        <span style="display:inline-block;background:rgba(6,182,212,0.1);color:#06b6d4;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:1px;margin-bottom:12px;">
          DIAGNOSTIC &amp; MAINTENANCE KNOWLEDGE HUB
        </span>
        <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:12px;">
          Technical Blog | HyperTune Garage — Car Care Guides
        </h1>
        <p style="font-size:16px;color:#94a3b8;max-width:800px;margin:0 auto;line-height:1.6;">
          Technical automotive guides, OBD2 fault-code analysis, hybrid warning explainers, and climate maintenance for drivers across Islamabad and Rawalpindi.
        </p>
      </div>

      <!-- Dedicated Service Guides Section -->
      <section style="margin-bottom:64px;" id="service-guides">
        <div style="margin-bottom:28px;border-bottom:1px solid #1e293b;padding-bottom:16px;">
          <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;letter-spacing:1px;display:block;margin-bottom:6px;">
            Workshop Service Manuals
          </span>
          <h2 style="font-size:26px;font-weight:800;color:#ffffff;margin:0 0 8px 0;">
            Service Guides
          </h2>
          <p style="font-size:14px;color:#94a3b8;max-width:800px;margin:0 0 16px 0;line-height:1.6;">
            Every HyperTune Garage service features a dedicated technical diagnostic &amp; maintenance guide covering Pakistani climate adaptations, manufacturer specifications, and troubleshooting.
          </p>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:4px;">
            ${serviceGuidesSSR.map(({ service: s, guide }) => `
              <a href="/blog/${guide.slug}/" style="display:inline-block;padding:8px 16px;border-radius:12px;font-size:12px;font-weight:700;background:#0b121e;color:#cbd5e1;border:1px solid #1e293b;text-decoration:none;">
                ${escapeHtml(serviceShortLabels[s.slug] || s.title)}
              </a>
            `).join('')}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:24px;">
          ${serviceGuidesSSR.map(({ service, guide }) => `
            <article style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                  <a href="/services/${service.slug}/" style="font-size:11px;font-weight:700;color:#06b6d4;text-decoration:none;text-transform:uppercase;letter-spacing:0.5px;">
                    Service: ${escapeHtml(service.title)}
                  </a>
                  <span style="font-size:10px;color:#64748b;font-family:monospace;text-transform:uppercase;">Service Guide</span>
                </div>
                <h3 style="font-size:18px;font-weight:800;color:#ffffff;margin:0 0 12px;line-height:1.4;text-align:left;">
                  <a href="/blog/${guide.slug}/" style="color:#ffffff;text-decoration:none;">
                    ${escapeHtml(guide.title)}
                  </a>
                </h3>
                <p style="font-size:13px;color:#94a3b8;line-height:1.6;margin-bottom:16px;text-align:justify;">
                  ${escapeHtml(guide.desc)}
                </p>
              </div>
              <div style="padding-top:16px;border-top:1px solid #1e293b;display:flex;align-items:center;justify-content:space-between;">
                <a href="/services/${service.slug}/" style="font-size:12px;color:#94a3b8;text-decoration:none;">
                  View Service &rarr;
                </a>
                <a href="/blog/${guide.slug}/" style="color:#06b6d4;font-weight:700;text-decoration:none;font-size:13px;display:inline-block;">
                  ${escapeHtml(guide.buttonText || 'Read Technical Guide')} &rarr;
                </a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- All Guides & Articles Section -->
      <section id="all-articles">
        <div style="margin-bottom:28px;border-bottom:1px solid #1e293b;padding-bottom:16px;">
          <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;letter-spacing:1px;display:block;margin-bottom:6px;">
            Complete Technical Library
          </span>
          <h2 style="font-size:26px;font-weight:800;color:#ffffff;margin:0 0 8px 0;">
            Blogs &amp; Articles
          </h2>
          <p style="font-size:14px;color:#94a3b8;max-width:800px;margin:0;line-height:1.6;">
            Explore diagnostic breakdowns, German vehicle troubleshooting, hybrid fault-code guides, and pre-purchase inspection checklists.
          </p>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:24px;">
          ${blogArticlesListingSSR.map((b) => `
            <article style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                  <span style="font-size:11px;font-weight:700;color:#06b6d4;text-transform:uppercase;">${escapeHtml(b.category)}</span>
                  <span style="font-size:11px;color:#64748b;">${escapeHtml(b.readTime)}</span>
                </div>
                <h3 style="font-size:18px;font-weight:800;color:#ffffff;margin:0 0 12px;line-height:1.4;text-align:left;">
                  <a href="/blog/${b.slug}/" style="color:#ffffff;text-decoration:none;">
                    ${escapeHtml(b.title)}
                  </a>
                </h3>
                <p style="font-size:13px;color:#94a3b8;line-height:1.6;margin-bottom:16px;text-align:justify;">${escapeHtml(b.excerpt)}</p>
              </div>
              <div>
                <div style="font-size:11px;color:#64748b;margin-bottom:12px;">
                  <span>By ${escapeHtml(b.author.name)}</span> • <span>${escapeHtml(b.publishedDate)}</span>
                </div>
                <a href="/blog/${b.slug}/" style="color:#06b6d4;font-weight:700;text-decoration:none;font-size:14px;display:inline-block;">
                  Read Full Technical Guide &rarr;
                </a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    </main>`;
  } else if (root === 'about' || root === 'about-us') {
    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${root === 'about' ? renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/about/')) : ''}
      <section style="margin-bottom:40px;">
        <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:16px;">
          About HyperTune Garage
        </h1>
        <p style="font-size:16px;color:#cbd5e1;line-height:1.8;max-width:900px;">
          HyperTune Garage delivers mechanical repairs, computerized diagnostics, and indoor PPF installation for drivers across Islamabad and Rawalpindi. Operating from Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad (44000), our workshop brings multiple automotive disciplines together under one roof—built around Performance • Protection • Perfection.
        </p>
      </section>

      <section style="margin-bottom:40px;">
        <h2 style="font-size:28px;font-weight:900;color:#ffffff;margin-bottom:12px;">Who We Are</h2>
        <p style="font-size:15px;color:#cbd5e1;line-height:1.75;max-width:900px;margin-bottom:12px;">
          HyperTune Garage is an independent automotive workshop serving car owners in Islamabad and Rawalpindi from our Police Foundation Sector O-9 hub in Islamabad. We focus on Japanese, German, and luxury vehicles, pairing multi-system diagnostic interfaces and workshop inspection tools with itemized pricing and WhatsApp inspection photos before repair work proceeds.
        </p>
      </section>

      <section style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:40px;">
        <h2 style="font-size:28px;font-weight:900;color:#ffffff;margin-bottom:12px;">Our Story</h2>
        <p style="font-size:15px;color:#cbd5e1;line-height:1.75;max-width:900px;margin-bottom:12px;">
          HyperTune Garage was built around a simple belief: every vehicle deserves attentive care, honest advice, and thorough workmanship. Serving Islamabad and Rawalpindi, we bring mechanical expertise, modern diagnostic practices, and vehicle protection services together under one roof.
        </p>
        <p style="font-size:15px;color:#cbd5e1;line-height:1.75;max-width:900px;margin-bottom:12px;">
          From routine maintenance and complex repairs to pre-purchase inspections and paint protection, our focus is on understanding each vehicle's condition and recommending practical solutions. We believe in transparent communication, careful workmanship, and helping customers make informed decisions at every stage.
        </p>
        <p style="font-size:14px;font-weight:800;color:#22d3ee;margin:0;">
          Performance • Protection • Perfection
        </p>
      </section>

      <section style="margin-bottom:40px;">
        <h2 style="font-size:28px;font-weight:900;color:#ffffff;margin-bottom:16px;">What We Do</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:20px;">
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">1. Automotive Diagnostics and Inspection</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Multi-system OBD fault-code scans and structured pre-purchase inspections with paint thickness checks and mechanical condition checks.</p>
            <a href="/services/inspection-diagnostics/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Diagnostics &amp; Inspections</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">2. Engine Repair and Overhaul</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Complete cylinder head work, timing chains, cooling system flushes, fuel injector servicing, and engine overhauls with vehicle-matched parts.</p>
            <a href="/services/engine-services/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Engine Services</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">3. Transmission and Drivetrain Services</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Automatic, CVT, manual, and dual-clutch (DCT/DSG) diagnostics, transmission fluid exchanges, valve body repairs, supported transmission adaptation checks, and 4x4 differentials.</p>
            <a href="/services/transmission-drivetrain/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Transmission Services</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">4. Preventive Maintenance and Mechanical Repair</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Scheduled oil changes (market-available oil brands arranged on request subject to vehicle compatibility and supplier availability), oil, air, cabin, and fuel filters, spark plug service, and a documented safety inspection based on your selected package.</p>
            <a href="/services/maintenance-servicing/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Maintenance Packages</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">5. Brake, Suspension and Steering Services</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Brake pad and disc inspection and replacement, shock and air-suspension repair, steering rack service, and computerized wheel alignment.</p>
            <a href="/services/brake-suspension-steering/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Brake &amp; Suspension Care</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">6. Automotive AC and Electrical Diagnostics</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">AC servicing, refrigerant pressure leak testing, compressor servicing and replacement, battery drain tracing, electrical circuit testing, and module fault diagnostics.</p>
            <a href="/services/car-ac-repair/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore AC &amp; Electrical Services</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">7. Paint Protection Film (PPF)</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Blade-free Paint Protection Film cut via computerized CAD plotter and installed inside our indoor PPF studio bay.</p>
            <a href="/services/paint-protection-film-ppf/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore PPF Studio</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">8. Ceramic Coating and Detailing</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Multi-stage dual-action paint correction guided by paint thickness checks, ceramic coating, and interior deep cleaning.</p>
            <a href="/services/car-detailing/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Detailing &amp; Ceramic</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">9. Vinyl Wrapping and Vehicle Protection</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Reversible cast vinyl color-change wraps in matte, satin, gloss, and metallic finishes with trim disassembly, edge tucking, and post-heat curing.</p>
            <a href="/services/vehicle-wrap/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Vinyl Wrapping</a>
          </div>
          <div style="background:#070c14;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">10. Body Repair, Paint and Restoration</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin-bottom:10px;">Exterior dent repair, collision bodywork, panel preparation, paint matching, refinishing, and appearance-focused body kit fitment.</p>
            <a href="/services/body-repair-paint/" style="color:#22d3ee;font-size:13px;font-weight:700;text-decoration:none;">Explore Body Repair &amp; Paint</a>
          </div>
        </div>
      </section>

      <section style="margin-bottom:40px;">
        <h2 style="font-size:28px;font-weight:900;color:#ffffff;margin-bottom:16px;">Workshop Facilities, Inspection Rigor &amp; Quality Standards</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:24px;">
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:24px;">
            <h3 style="font-size:18px;font-weight:800;color:#22d3ee;margin-bottom:8px;">Workshop Facilities &amp; Equipment</h3>
            <ul style="color:#cbd5e1;font-size:13px;line-height:1.6;padding-left:18px;margin:0;">
              <li style="margin-bottom:6px;"><strong style="color:#ffffff;">Vehicle Inspections &amp; Pre-Purchase Diagnostics:</strong> Comprehensive vehicle health checks, clear diagnostic findings, and itemized repair recommendations to help customers make informed buying and maintenance decisions.</li>
              <li style="margin-bottom:6px;"><strong style="color:#ffffff;">Catalytic Cleaning:</strong> Specialized cleaning removes carbon deposits and contaminants to support exhaust flow and engine efficiency.</li>
              <li style="margin-bottom:6px;"><strong style="color:#ffffff;">Indoor PPF &amp; Ceramic Studio Bay:</strong> Computerized CAD plotters cut protective film patterns off the vehicle—keeping blades off clear coat—inside our dedicated indoor application bay.</li>
              <li><strong style="color:#ffffff;">Computerized Wheel Alignment &amp; Machining Support:</strong> Dedicated alignment bay paired with workshop machining equipment and multi-system diagnostics.</li>
            </ul>
          </div>
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:24px;">
            <h3 style="font-size:18px;font-weight:800;color:#22d3ee;margin-bottom:8px;">Inspection Photos &amp; Itemized Quotes</h3>
            <p style="color:#cbd5e1;font-size:14px;line-height:1.6;">Technicians share diagnostic findings, inspection photos, and line-by-line parts and labor quotes for owner approval before repair work proceeds.</p>
          </div>
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:24px;">
            <h3 style="font-size:18px;font-weight:800;color:#22d3ee;margin-bottom:8px;">Written Warranty Terms</h3>
            <p style="color:#cbd5e1;font-size:14px;line-height:1.6;">Service-specific warranty coverage and parts terms are confirmed in writing on your itemized estimate and final invoice.</p>
          </div>
        </div>
      </section>

      <section style="margin-bottom:40px;">
        <h2 style="font-size:28px;font-weight:900;color:#ffffff;margin-bottom:12px;">Automotive Experience &amp; Technical Expertise</h2>
        <p style="font-size:15px;color:#cbd5e1;line-height:1.75;max-width:900px;margin-bottom:12px;">
          At HyperTune Garage, our experience is built around hands-on automotive care across multiple vehicle brands and service categories. From mechanical repairs and advanced diagnostics to pre-purchase inspections and vehicle protection, we focus on understanding each vehicle's condition before recommending the right solution.
        </p>
        <p style="font-size:15px;color:#cbd5e1;line-height:1.75;max-width:900px;margin-bottom:20px;">
          Our approach combines systematic inspections, modern diagnostic equipment, practical workshop expertise and transparent communication—helping customers make confident decisions about their vehicles.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:20px;">
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">1. Multi-Brand Vehicle Experience</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;">Experience working with Japanese, German, European and other vehicle makes, from everyday cars to luxury and performance vehicles.</p>
          </div>
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">2. Diagnostic &amp; Pre-Purchase Expertise</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;">Vehicle health assessments, fault diagnosis, electronic system checks and pre-purchase inspections to help customers make informed decisions.</p>
          </div>
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">3. Mechanical Repair Experience</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;">Hands-on work covering engine, transmission, suspension, braking, cooling and electrical systems.</p>
          </div>
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">4. Vehicle Protection &amp; Appearance</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;">Practical experience in paint protection film, ceramic coating, detailing, vinyl wrapping and body refinishing.</p>
          </div>
          <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:20px;">
            <h3 style="font-size:17px;font-weight:800;color:#ffffff;margin-bottom:8px;">5. Customer-Focused Workshop Process</h3>
            <p style="color:#94a3b8;font-size:13px;line-height:1.6;">Inspection evidence, transparent findings, itemized estimates and customer approval before repair work begins.</p>
          </div>
        </div>
      </section>

      <section style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;">
        <h2 style="font-size:22px;font-weight:900;color:#ffffff;margin-bottom:10px;">Police Foundation Sector O-9 Flagship Hub</h2>
        <p style="color:#cbd5e1;font-size:14px;line-height:1.6;margin-bottom:14px;">
          Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan • Sat – Thu: 10:00 AM – 10:00 PM (Friday Closed)
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <a href="tel:+923330177717" style="color:#22d3ee;font-weight:700;text-decoration:none;">+92 333 0177717</a>
          <a href="mailto:info@hypertunegarage.pk" style="color:#cbd5e1;text-decoration:none;">info@hypertunegarage.pk</a>
          <a href="https://www.google.com/maps?cid=17560337124718439273&amp;g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF&amp;hl=en&amp;gl=PK&amp;source=embed" target="_blank" rel="noopener noreferrer" style="color:#22d3ee;font-weight:700;text-decoration:none;">Google Maps Directions</a>
          <a href="https://wa.me/923330177717?text=Hi%20HyperTune%20Garage,%20I%20want%20to%20inquire%20about%20your%20services." target="_blank" rel="noopener noreferrer" style="color:#34d399;font-weight:700;text-decoration:none;">WhatsApp Consultation</a>
          <a href="/contact/" style="color:#cbd5e1;font-weight:700;text-decoration:none;">Contact Page</a>
          <a href="https://www.instagram.com/hyper.tunegarage" target="_blank" rel="noopener noreferrer" style="color:#cbd5e1;text-decoration:none;">Instagram</a>
          <a href="https://www.facebook.com/profile.php?id=61589327521589" target="_blank" rel="noopener noreferrer" style="color:#cbd5e1;text-decoration:none;">Facebook</a>
          <a href="https://www.tiktok.com/@hypertune.garage" target="_blank" rel="noopener noreferrer" style="color:#cbd5e1;text-decoration:none;">TikTok</a>
          <a href="https://www.youtube.com/@HyperTuneGarage" target="_blank" rel="noopener noreferrer" style="color:#cbd5e1;text-decoration:none;">YouTube</a>
          <a href="https://hypertunegarage.pk/" style="color:#cbd5e1;font-weight:700;text-decoration:none;">HyperTuneGarage.pk</a>
        </div>
      </section>
    </main>`;
  } else if (root === 'contact') {
    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/contact/'))}
      <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:16px;">
        Contact HyperTune Garage
      </h1>
      <p style="font-size:16px;color:#94a3b8;margin-bottom:32px;line-height:1.6;">
        <strong style="color:#e2e8f0;display:block;margin-bottom:6px;">Clear Answers Before Any Work Begins.</strong>
        Reach out directly to our workshop team for service bookings, PPF consultations, or vehicle health inquiries at our Islamabad Flagship Hub. Whether you’re scheduling routine diagnostics, planning paint protection, or seeking a second opinion on a mechanical issue, our technicians provide itemized estimates and practical maintenance guidance.
      </p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));gap:24px;margin-bottom:32px;">
        <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:24px;">
          <h2 style="font-size:18px;font-weight:800;color:#06b6d4;margin-bottom:12px;">📍 Workshop Address</h2>
          <p style="color:#cbd5e1;line-height:1.6;font-size:14px;">Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000</p>
        </div>
        <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:24px;">
          <h2 style="font-size:18px;font-weight:800;color:#06b6d4;margin-bottom:12px;">📞 Phone &amp; WhatsApp</h2>
          <p style="color:#cbd5e1;line-height:1.6;font-size:14px;">Direct: <a href="tel:+923330177717" style="color:#06b6d4;text-decoration:none;font-weight:700;">+92 333 0177717</a></p>
          <p style="color:#cbd5e1;line-height:1.6;font-size:14px;">WhatsApp: <a href="https://wa.me/923330177717" target="_blank" rel="noopener noreferrer" style="color:#06b6d4;text-decoration:none;font-weight:700;">Chat with Us</a></p>
        </div>
        <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:24px;">
          <h2 style="font-size:18px;font-weight:800;color:#06b6d4;margin-bottom:12px;">⏰ Operating Hours</h2>
          <p style="color:#cbd5e1;line-height:1.6;font-size:14px;">Saturday – Thursday: 10:00 AM – 10:00 PM</p>
          <p style="color:#f87171;font-weight:700;font-size:13px;">Friday: Closed</p>
        </div>
      </div>
    </main>`;
  } else if (root === 'gallery') {
    mainContentHtml = `
    <main class="pt-28 sm:pt-32 md:pt-36 pb-16 space-y-10">
      <section class="bg-[#05080e] border-b border-slate-800 py-16 px-4 relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-transparent to-blue-500/10 opacity-50 pointer-events-none"></div>
        <div class="max-w-7xl mx-auto relative z-10 mb-6 flex justify-start">
          ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/gallery/'))}
        </div>
        <div class="max-w-7xl mx-auto space-y-4 text-center relative z-10">
          <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">
            Illustrative Service Showcase
          </span>
          <h1 class="text-4xl md:text-5xl font-black text-white">
            HyperTune Garage <span class="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Workshop Gallery</span>
          </h1>
          <p class="text-slate-300 text-sm md:text-base max-w-3xl mx-auto leading-relaxed">
            Visual examples representing PPF, detailing, mechanical overhaul, transmission, suspension, and refinishing scopes offered at HyperTune Garage.
          </p>
        </div>
      </section>
      <div id="gallery-categories" class="max-w-7xl mx-auto px-3 sm:px-4 space-y-10">
        <div class="bg-[#0b121e] border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5">
          <div class="space-y-1 text-center md:text-left">
            <h2 class="text-2xl font-black text-white">Follow HyperTune Garage</h2>
            <p class="text-sm text-slate-400">Performance • Protection • Perfection</p>
          </div>
          <div class="flex flex-wrap justify-center gap-2">
            ${SOCIAL_PROFILES.map((p) => `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white flex items-center gap-1.5">${escapeHtml(p.label)}<span class="text-cyan-400">${escapeHtml(p.handle)}</span></a>`).join('')}
          </div>
        </div>
      </div>
    </main>`;
  } else if (root === 'testimonials') {
    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/testimonials/'))}
      <div style="text-align:center;margin-bottom:32px;">
        <span style="display:inline-block;background:rgba(6,182,212,0.1);color:#06b6d4;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:1px;margin-bottom:12px;">
          GOOGLE BUSINESS PROFILE REVIEWS
        </span>
        <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:12px;">
          Google Customer Reviews
        </h1>
        <p style="font-size:16px;color:#94a3b8;max-width:800px;margin:0 auto 24px;line-height:1.6;">
          Genuine reviews retrieved directly from HyperTune Garage's connected Google Business Profile in Sector O-9, Islamabad—prioritizing detailed customer feedback.
        </p>
      </div>
      <div style="background:#0b121e;border:1px solid #1e293b;border-radius:24px;padding:32px;text-align:center;">
        <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin:0 0 12px;">Google Reviews Only</h2>
        <p style="color:#94a3b8;font-size:14px;max-width:640px;margin:0 auto 20px;line-height:1.6;">
          Customer reviews load live from our connected Google Business Profile cache. You can also view all reviews directly on Google Maps.
        </p>
        <a href="${escapeHtml(HYPERTUNE_GOOGLE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" style="background:#0f172a;color:#22d3ee;border:1px solid #334155;padding:12px 20px;border-radius:12px;font-weight:700;text-decoration:none;font-size:13px;display:inline-block;">View on Google</a>
      </div>
      <div style="text-align:center;margin-top:40px;">
        <a href="/book-appointment/" style="background:#06b6d4;color:#030712;padding:14px 28px;border-radius:10px;font-weight:800;text-decoration:none;font-size:14px;display:inline-block;">Book Service Appointment</a>
      </div>
    </main>`;
  } else if (root === 'faq') {
    mainContentHtml = `
    <main style="max-width:1000px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/faq/'))}
      <div style="text-align:center;margin-bottom:40px;">
        <span style="color:#06b6d4;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;display:inline-block;margin-bottom:8px;">
          Authoritative Technical Knowledge Base
        </span>
        <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin:0 0 12px 0;">
          Frequently Asked Questions (FAQ)
        </h1>
        <p style="font-size:15px;color:#94a3b8;max-width:700px;margin:0 auto;line-height:1.6;">
          Detailed technical procedures, warranty terms, diagnostic protocols, and workshop guidelines for car owners across Islamabad and Rawalpindi.
        </p>
      </div>

      <div style="display:flex;flex-direction:column;gap:20px;">
        ${faqData.map((f) => `
          <article style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
              <span style="background:rgba(6,182,212,0.1);color:#06b6d4;font-size:11px;font-weight:700;padding:3px 10px;border-radius:6px;border:1px solid rgba(6,182,212,0.25);text-transform:uppercase;">
                ${escapeHtml(f.category)}
              </span>
            </div>
            <h2 style="font-size:18px;font-weight:800;color:#ffffff;margin:0 0 12px 0;line-height:1.4;">
              ${escapeHtml(f.question)}
            </h2>
            <p style="font-size:14px;color:#cbd5e1;line-height:1.6;margin:0 0 16px 0;">
              ${escapeHtml(f.answer)}
            </p>
            ${f.keyHighlights && f.keyHighlights.length > 0 ? `
              <div style="background:#070c14;border:1px solid rgba(6,182,212,0.2);border-radius:10px;padding:14px;margin-bottom:16px;">
                <span style="color:#06b6d4;font-size:11px;font-weight:700;text-transform:uppercase;display:block;margin-bottom:8px;">Technical Standards</span>
                <ul style="margin:0;padding-left:18px;color:#cbd5e1;font-size:12px;line-height:1.6;">
                  ${f.keyHighlights.map((h) => `<li style="margin-bottom:4px;">${escapeHtml(h)}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
            ${f.details && f.details.length > 0 ? `
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
                ${f.details.map((d) => `<div style="background:#0f172a;border:1px solid rgba(30,41,59,0.8);border-radius:10px;padding:12px;"><p style="font-size:12px;color:#cbd5e1;line-height:1.6;margin:0;">${escapeHtml(d)}</p></div>`).join('')}
              </div>
            ` : ''}
            ${f.comprehensiveOverview ? `
              <div style="background:#080e1a;border:1px solid rgba(30,41,59,0.8);border-radius:10px;padding:16px;margin-bottom:16px;">
                <span style="color:#06b6d4;font-size:11px;font-weight:700;text-transform:uppercase;display:block;margin-bottom:6px;">Engineering Methodology</span>
                <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0;">${escapeHtml(f.comprehensiveOverview)}</p>
              </div>
            ` : ''}
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding-top:12px;border-top:1px solid #1e293b;">
              ${f.relatedService ? `
                <a href="${f.relatedService.href}" style="display:inline-flex;align-items:center;gap:6px;background:#0f172a;color:#06b6d4;border:1px solid rgba(6,182,212,0.3);padding:6px 12px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">
                  <span>Service: ${escapeHtml(f.relatedService.title)} →</span>
                </a>
              ` : ''}
              ${f.relatedArticle ? `
                <a href="${f.relatedArticle.href}" style="display:inline-flex;align-items:center;gap:6px;background:#0f172a;color:#06b6d4;border:1px solid rgba(6,182,212,0.3);padding:6px 12px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">
                  <span>Guide: ${escapeHtml(f.relatedArticle.title)} →</span>
                </a>
              ` : ''}
              ${f.relatedBrand ? `
                <a href="${f.relatedBrand.href}" style="display:inline-flex;align-items:center;gap:6px;background:#0f172a;color:#06b6d4;border:1px solid rgba(6,182,212,0.3);padding:6px 12px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">
                  <span>Specialist: ${escapeHtml(f.relatedBrand.name)} →</span>
                </a>
              ` : ''}
              ${f.relatedLocation ? `
                <a href="${f.relatedLocation.href}" style="display:inline-flex;align-items:center;gap:6px;background:#0f172a;color:#06b6d4;border:1px solid rgba(6,182,212,0.3);padding:6px 12px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">
                  <span>Hub: ${escapeHtml(f.relatedLocation.name)} →</span>
                </a>
              ` : ''}
            </div>
          </article>
        `).join('')}
      </div>

      <div style="text-align:center;margin-top:40px;background:#0b121e;border:1px solid rgba(6,182,212,0.3);border-radius:16px;padding:32px;">
        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin:0 0 10px 0;">Need a Workshop Diagnosis or Custom Quote?</h2>
        <p style="font-size:14px;color:#94a3b8;margin:0 0 20px 0;">Our experienced technicians at Police Foundation, Sector O-9, Islamabad are ready to inspect your vehicle.</p>
        <a href="/book-appointment/" style="background:#06b6d4;color:#030712;padding:12px 24px;border-radius:8px;font-weight:800;text-decoration:none;font-size:14px;display:inline-block;margin-right:12px;">Book Workshop Slot</a>
        <a href="https://wa.me/923330177717?text=Hi%20HyperTune%20Garage,%20I%20have%20a%20technical%20question" target="_blank" rel="noopener noreferrer" style="background:#10b981;color:#030712;padding:12px 24px;border-radius:8px;font-weight:800;text-decoration:none;font-size:14px;display:inline-block;">WhatsApp Workshop Team</a>
      </div>
    </main>`;
  } else if (root === 'book-appointment') {
    mainContentHtml = `
    <main style="max-width:900px;margin:32px auto;padding:0 16px;text-align:center;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/book-appointment/'))}
      <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:12px;">
        Book Your Service Appointment
      </h1>
      <p style="font-size:16px;color:#94a3b8;margin-bottom:32px;">
        Schedule multi-brand diagnostic scans, periodic maintenance, PPF quotes, or mechanical repairs at HyperTune Garage Islamabad.
      </p>
      <div style="background:#0b121e;border:1px solid #06b6d4;border-radius:16px;padding:32px;max-width:600px;margin:0 auto;">
        <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:12px;">Instant WhatsApp Confirmation</h2>
        <p style="color:#cbd5e1;font-size:14px;line-height:1.6;margin-bottom:24px;">Send us your vehicle model and required service for immediate appointment scheduling and cost estimation.</p>
        <a href="https://wa.me/923330177717?text=Hi%20HyperTune%20Garage,%20I%20would%20like%20to%20book%20a%20service%20appointment" target="_blank" rel="noopener noreferrer" style="background:#06b6d4;color:#030712;padding:14px 28px;border-radius:8px;font-weight:800;text-decoration:none;display:inline-block;font-size:16px;">
          Book via WhatsApp (+92 333 0177717)
        </a>
      </div>
    </main>`;
  } else if (root === 'warranty-specs') {
    mainContentHtml = `
    <main style="max-width:1000px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/warranty-specs/'))}
      <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:16px;">
        Warranty &amp; Service Terms
      </h1>
      <p style="font-size:16px;color:#94a3b8;line-height:1.8;margin-bottom:24px;">
        Review how workmanship coverage, parts options, and product terms are confirmed on your HyperTune Garage estimate and final service invoice.
      </p>
      <div style="background:#0b121e;border:1px solid #1e293b;border-radius:12px;padding:24px;margin-bottom:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#06b6d4;margin-bottom:12px;">12-Month Written Parts Warranty &amp; Service Terms</h2>
        <ul style="color:#cbd5e1;font-size:14px;line-height:2;padding-left:20px;">
          <li>Eligible Parts (Engine Services, Transmission &amp; Drivetrain, Brake/Suspension/Steering, Car AC Repair): Eligible replacement parts may carry a written warranty of up to 12 months, subject to the individual manufacturer&#39;s or supplier&#39;s warranty terms, component eligibility and applicable conditions.</li>
          <li>PPF Film &amp; Ceramic Coating: Coverage follows the specific film or product line chosen at booking and recommended wash care.</li>
          <li>Other Mechanical, Diagnostic &amp; Body Services: Exact invoice terms and parts selections are confirmed in writing on your estimate.</li>
        </ul>
      </div>
    </main>`;
  } else if (root === 'privacy-policy') {
    mainContentHtml = `
    <main style="max-width:960px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/privacy-policy/'))}
      <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:12px;">
        Privacy Policy
      </h1>
      <p style="font-size:13px;color:#94a3b8;line-height:1.6;margin-bottom:24px;">
        Document Reference: HPG-PRIV-2025 &bull; Effective Date: January 1, 2025 &bull; Last Updated: December 21, 2026 &bull; Applies to HyperTune Garage Islamabad Flagship Hub (serving Islamabad &amp; Rawalpindi).
      </p>
      <section style="background:#070c14;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:20px;">
        <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:10px;">1. Information We Collect</h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.7;margin:0;">
          HyperTune Garage collects vehicle identification details (make, model, year, VIN, license plate, mileage, engine code) and customer contact information (name, mobile number, WhatsApp contact, email) to manage maintenance records, diagnostic reports, invoices, and applicable parts warranty tracking.
        </p>
      </section>
      <section style="background:#070c14;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:20px;">
        <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:10px;">2. Inspection Photos, Diagnostic Logs &amp; Media</h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.7;margin:0;">
          Technicians capture inspection photos and diagnostic records to share transparent job estimates via WhatsApp, support quality assurance and warranty claims, and document anonymized vehicle transformations (license plates blurred upon request).
        </p>
      </section>
      <section style="background:#070c14;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:20px;">
        <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:10px;">3. Data Confidentiality &amp; Zero Third-Party Selling</h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.7;margin:0;">
          HyperTune Garage never sells, rents, or trades your personal information, phone number, or vehicle history to third-party telemarketers, insurance brokers, or advertising networks.
        </p>
      </section>
      <section id="google-business-profile-data" style="background:#070c14;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:20px;">
        <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:12px;">4. Google Business Profile Data</h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.7;margin-bottom:12px;">
          HyperTune Garage is planning a first-party integration with the Google Business Profile APIs to display authentic Google reviews on <a href="https://hypertunegarage.pk/" style="color:#22d3ee;">hypertunegarage.pk</a>. This integration is currently planned and not yet active. When enabled, the practices below govern how HyperTune Garage authorizes, accesses, stores, and displays Google Business Profile data.
        </p>
        <ul style="font-size:13px;color:#cbd5e1;line-height:1.75;padding-left:20px;margin-bottom:14px;">
          <li><strong>Google account authorization:</strong> HyperTune Garage uses Google OAuth 2.0 authorization to connect only its own authorized Google Business Profile account. We do not ask website visitors to sign in with Google or grant access to their personal Google accounts.</li>
          <li><strong>Scope:</strong> The planned integration requests <code style="color:#67e8f9;">https://www.googleapis.com/auth/business.manage</code> to access authorized Business Profile account, location, and review information.</li>
          <li><strong>Information accessed:</strong> Business Profile account and location details, customer review text, reviewer display names where provided by Google, star ratings, review dates, and owner replies where available.</li>
          <li><strong>Purpose:</strong> Retrieve authentic customer reviews from HyperTune Garage&rsquo;s Google Business Profile for transparent display with clear Google attribution on our website.</li>
          <li><strong>Storage and security:</strong> The planned integration will store OAuth refresh tokens only on the server in encrypted form. HyperTune Garage will never expose OAuth tokens, client secrets, or administrative credentials to website visitors.</li>
          <li><strong>Redis and review caching:</strong> A server-side Redis store will hold protected, temporary OAuth authorization state, deleted after the authorization flow expires or completes, and temporarily cache review data to improve website performance and reduce unnecessary API requests. We will document exact cache durations once the integration launches.</li>
          <li><strong>Data sharing and service providers:</strong> Infrastructure providers will process Google Business Profile data strictly to host, route, cache, and operate the website and integration. These planned providers include our web hosting platform (Vercel) and managed Redis provider (Upstash). HyperTune Garage does not sell Google API data, share it with advertising networks or data brokers, or use it to train AI or machine-learning models.</li>
          <li><strong>Retention and deletion:</strong> Final retention windows and automated deletion routines are not yet active because the integration is still planned. We will establish and document exact retention settings when we implement the feature. After disconnecting the integration or receiving a valid deletion request, we will stop syncing new data and remove stored encrypted tokens and cached review records through administrative deletion.</li>
          <li><strong>User choices and revocation:</strong> The authorized Google account owner can revoke access at any time via <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer" style="color:#22d3ee;">Google Account Permissions</a>. Reviewers can edit or delete their own reviews directly on Google Maps or Google Business Profile. We reflect updates or deletions when the cache refreshes or after manual removal upon request.</li>
        </ul>
        <p style="font-size:13px;color:#cbd5e1;line-height:1.7;background:#0b121e;border:1px solid rgba(6,182,212,0.3);border-radius:10px;padding:12px;margin:0;">
          <strong>Google API Services User Data Policy &amp; Limited Use:</strong> HyperTune Garage&rsquo;s use and transfer to any other app of information received from Google APIs will adhere to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" style="color:#22d3ee;">Google API Services User Data Policy</a>, including the Limited Use requirements where applicable.
        </p>
      </section>
      <section style="background:#070c14;border:1px solid #1e293b;border-radius:16px;padding:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:10px;">5. Your Data Access Rights &amp; Contact</h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.7;margin:0;">
          Request a copy of your repair history, update contact details, or submit a privacy or Google review cache removal request via WhatsApp (<a href="tel:+923330177717" style="color:#22d3ee;">+92 333 0177717</a>) or email (<a href="mailto:info@hypertunegarage.pk" style="color:#22d3ee;">info@hypertunegarage.pk</a>).
        </p>
      </section>
    </main>`;
  } else if (root === 'terms-conditions') {
    mainContentHtml = `
    <main style="max-width:900px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/terms-conditions/'))}
      <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:16px;">
        Terms &amp; Conditions
      </h1>
      <p style="font-size:14px;color:#94a3b8;line-height:1.8;margin-bottom:16px;">
        All repair estimates, diagnostic assessments, and turnaround times provided by HyperTune Garage are subject to physical vehicle teardown and inspection. Warranty claims require presenting the original service invoice and adhering to scheduled post-service checkups.
      </p>
    </main>`;
  } else if (root === 'sitemap') {
    mainContentHtml = `
    <main style="max-width:1280px;margin:32px auto;padding:0 16px;">
      ${renderSSRBreadcrumbHtml(getCoreBreadcrumbs('/sitemap/'))}
      <div style="text-align:center;margin-bottom:40px;">
        <span style="display:inline-block;background:rgba(6,182,212,0.1);color:#06b6d4;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:1px;margin-bottom:12px;">
          INDEX &amp; NAVIGATION DIRECTORY
        </span>
        <h1 style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:12px;">
          HTML Site Map &amp; Complete Directory
        </h1>
        <p style="font-size:16px;color:#94a3b8;max-width:800px;margin:0 auto;line-height:1.6;">
          Complete index of all pages, ${servicesDataSSR.length} core automotive repair services, ${brandsDataSSR.length} vehicle brand specialist hubs, workshop locations, and technical diagnostic guides at HyperTune Garage.
        </p>
      </div>

      <!-- Core Pages Section -->
      <section style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#06b6d4;margin-bottom:16px;">🏢 Primary Website Pages</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:12px;">
          <a href="/" style="color:#cbd5e1;text-decoration:none;">🏠 Home</a>
          <a href="/services/" style="color:#cbd5e1;text-decoration:none;">🔧 All Services Directory</a>
          <a href="/brands/" style="color:#cbd5e1;text-decoration:none;">🏎️ Brand Specialists</a>
          <a href="/locations/" style="color:#cbd5e1;text-decoration:none;">📍 Workshop Locations</a>
          <a href="/testimonials/" style="color:#cbd5e1;text-decoration:none;">⭐ Customer Testimonials</a>
          <a href="/gallery/" style="color:#cbd5e1;text-decoration:none;">📸 Project Gallery</a>
          <a href="/blog/" style="color:#cbd5e1;text-decoration:none;">📝 Technical Blog</a>
          <a href="/about/" style="color:#cbd5e1;text-decoration:none;">ℹ️ About HyperTune</a>
          <a href="/contact/" style="color:#cbd5e1;text-decoration:none;">📞 Contact Us</a>
          <a href="/faq/" style="color:#cbd5e1;text-decoration:none;">❓ Frequently Asked Questions</a>
          <a href="/book-appointment/" style="color:#cbd5e1;text-decoration:none;">📅 Book Appointment</a>
          <a href="/warranty-specs/" style="color:#cbd5e1;text-decoration:none;">🛡️ Warranty &amp; Service Terms</a>
        </div>
      </section>

      <!-- Services Section -->
      <section style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#06b6d4;margin-bottom:16px;">🛠️ ${servicesDataSSR.length} Core Automotive Repair Services</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:12px;">
          ${servicesDataSSR.map((s) => `
            <a href="/services/${s.slug}/" style="color:#cbd5e1;text-decoration:none;display:block;padding:8px;background:#05080e;border-radius:8px;">
              <strong>${escapeHtml(s.title)}</strong>
            </a>
          `).join('')}
        </div>
      </section>

      <!-- Brand Specialists Section -->
      <section style="background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:24px;margin-bottom:24px;">
        <h2 style="font-size:20px;font-weight:800;color:#06b6d4;margin-bottom:16px;">🚗 ${brandsDataSSR.length} Vehicle Brand Specialist Hubs</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:12px;">
          ${brandsDataSSR.map((b) => `
            <a href="/brands/${b.slug}/" style="color:#cbd5e1;text-decoration:none;display:block;padding:8px;background:#05080e;border-radius:8px;">
              <strong>${escapeHtml(b.name)}</strong>
            </a>
          `).join('')}
        </div>
      </section>
    </main>`;
  } else if (!root) {
    // HOME PAGE FULL STABLE SSR MATCHING REACT DESKTOP & MOBILE LAYOUT TO PREVENT CLS AND OPTIMIZE SEO
    mainContentHtml = `
    <div class="space-y-20 pb-16">
      <!-- HERO SECTION -->
      <section class="relative min-h-[85vh] flex items-center pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-16 px-3 sm:px-4 bg-slate-950 overflow-hidden">
        <!-- Atmospheric Workshop Gradient Backdrop -->
        <div class="absolute inset-0 z-0 pointer-events-none">
          <div class="absolute inset-0 bg-gradient-to-b from-slate-950 via-[#060c16] to-slate-950"></div>
          <div class="absolute top-0 right-1/4 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[140px]"></div>
          <div class="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px]"></div>
        </div>

        <div class="relative z-30 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <!-- Left Column: Copy & Actions -->
          <div class="lg:col-span-6 space-y-5 sm:space-y-6 text-center lg:text-left">
            <!-- Trust Badge -->
            <div class="inline-flex items-center gap-1.5 sm:gap-2 bg-cyan-950/70 border border-cyan-500/30 px-3 py-1 sm:py-1.5 rounded-full text-cyan-400 font-bold text-[11px] sm:text-xs uppercase tracking-wider max-w-full text-left">
              <span>★ Independent Multi-Brand Automotive Workshop &amp; PPF Studio</span>
            </div>

            <!-- Main Headline -->
            <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15] sm:leading-[1.1] break-words">
              Paint Protection Film (PPF) &amp; <span class="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Detailing Studio</span>
            </h1>

            <!-- Subhead -->
            <p class="text-slate-300 text-sm sm:text-base lg:text-lg font-normal leading-relaxed mx-auto lg:mx-0 max-w-2xl text-justify">
              Get PPF, Ceramic Coating, Car Detailing, Vehicle Diagnostics, Engine Tune-up, Auto Repair &amp; Maintenance Services at our <strong>Islamabad</strong> hub serving <strong>Rawalpindi</strong>. We care for Honda, Toyota, Suzuki, Hyundai, Kia, Haval, MG, Changan, and European cars.
            </p>

            <!-- CTA Buttons -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-2">
              <a
                href="/book-appointment/"
                class="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-sm shadow-xl shadow-cyan-500/30 flex items-center justify-center gap-2.5 transition-all text-center"
              >
                Book Service Appointment
              </a>

              <a
                href="https://wa.me/923330177717?text=Hi%20HyperTune%20Garage%2C%20I%20want%20to%20get%20an%20instant%20PPF%20and%20repair%20estimate."
                target="_blank"
                rel="noopener noreferrer"
                class="w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/20 transition-all text-center"
              >
                Instant WhatsApp Estimate
              </a>
            </div>

            <!-- Micro Trust Specs -->
            <div class="pt-3 sm:pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-6 text-xs text-slate-400 border-t border-slate-800/80">
              <div class="flex items-center gap-1.5">
                <span class="text-cyan-400 font-bold">✔</span>
                <span>Blade-Free CAD Plotter PPF</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="text-cyan-400 font-bold">🛡</span>
                <span>Indoor PPF Studio Bay</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="text-amber-400 font-bold">★</span>
                <span>Itemized Pre-Work Quotes</span>
              </div>
            </div>
          </div>

          <!-- Right Column: Premium Interactive PPF Studio Carousel -->
          <div class="lg:col-span-6 relative">
            <div class="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 group">
              <!-- Animated Slide Container -->
              <div class="relative h-[290px] sm:h-[380px] md:h-[430px] w-full bg-slate-950">
                <img
                  src="/images/hero_porsche_studio_1787240154464_800w.webp"
                  srcset="/images/hero_porsche_studio_1787240154464_800w.webp 800w, /images/hero_porsche_studio_1787240154464.webp 1280w"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 640px"
                  alt="HyperTune Garage Precision PPF Studio"
                  width="640"
                  height="430"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                  class="absolute inset-0 w-full h-full object-cover"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[#05080e] via-transparent to-black/30 opacity-90"></div>
              </div>

              <!-- Floating Slide Details Box -->
              <div class="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 right-2.5 sm:right-4 bg-slate-950/92 backdrop-blur-md p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-800 space-y-2 sm:space-y-3 shadow-2xl z-20">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-black shrink-0">
                      🛡
                    </div>
                    <div class="min-w-0">
                      <p class="text-white font-extrabold text-xs sm:text-sm leading-tight truncate">HyperTune Garage Precision PPF Studio</p>
                      <p class="text-slate-300 text-[11px] sm:text-xs mt-0.5 line-clamp-1">Computerized CAD-Cut Patterns • Indoor PPF Studio Bay</p>
                    </div>
                  </div>
                  <span class="hidden xs:inline-flex bg-cyan-500 text-slate-950 font-extrabold text-[9px] sm:text-[10px] uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg shrink-0">
                    HyperTune Garage Paint Protection
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Trust Standards -->
      <section class="max-w-7xl mx-auto px-4 space-y-10">
        <div class="text-center space-y-3 max-w-2xl mx-auto">
          <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Uncompromising Standards</span>
          <h2 class="text-3xl font-black text-white">Why Vehicle Owners Trust HyperTune Garage</h2>
          <p class="text-slate-400 text-sm">Independent multi-brand diagnostics, itemized estimates, and dedicated workshop care.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <h3 class="text-lg font-bold text-white">Multi-Brand Computerized Diagnostics</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">Our team uses multi-brand computerized diagnostic scanners and compatible interfaces to inspect engine, transmission, ABS, hybrid, and body control systems.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <h3 class="text-lg font-bold text-white">Vehicle-Matched Parts Sourcing</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">We source Bosch, Lemförder, Sachs, Bilstein, and vehicle-matched replacement parts confirmed on your estimate.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <h3 class="text-lg font-bold text-white">Written Service Terms</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">Every approved repair and protection job includes clear, service-specific written terms on your invoice.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <h3 class="text-lg font-bold text-white">Experienced Multi-Brand Technicians</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">Experienced mechanical and electrical technicians inspect every fault systematically before starting repairs.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <h3 class="text-lg font-bold text-white">Inspection Photos &amp; Updates</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">You receive clear inspection photos and diagnostic updates before approving any repair work.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <h3 class="text-lg font-bold text-white">Modern Diagnostics &amp; Alignment</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">Our workshop operates multi-system diagnostic platforms, computerized wheel alignment equipment, and a CAD plotter.</p>
          </div>
        </div>
      </section>

      <!-- Core Services Showcase (All ${servicesData.length} Services) -->
      <section class="max-w-7xl mx-auto px-4 space-y-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Automotive Engineering &amp; Studio Offerings</span>
            <h2 class="text-3xl font-black text-white mt-1">All Main Services</h2>
            <p class="text-xs text-slate-400">Indicative ranges depend on vehicle size, selected coverage and inspection.</p>
          </div>
          <a href="/services/" class="text-cyan-400 font-bold text-sm hover:underline">All Services &rarr;</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          ${servicesData.map((s) => `
            <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
              <span class="text-cyan-400 font-bold text-xs uppercase">${escapeHtml(s.category)}</span>
              <h3 class="text-lg font-bold text-white">${escapeHtml(s.title)}</h3>
              <p class="text-slate-400 text-xs leading-relaxed text-justify">${escapeHtml(s.shortDesc)}</p>
              <a href="/services/${s.slug}/" class="text-cyan-400 font-bold text-xs hover:underline inline-block pt-1">Read Technical Specs &rarr;</a>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Dedicated Brand Specialist Hubs -->
      <section class="max-w-7xl mx-auto px-4 space-y-6">
        <div class="bg-[#0b121e] border border-slate-800/90 rounded-2xl p-5 md:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-xs font-bold text-slate-300 uppercase tracking-wider">Dedicated Brand Specialist Hubs (${brandsData.length} Makes)</p>
            <a href="/brands/" class="text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors">All 28 Brands &rarr;</a>
          </div>
          <div class="flex flex-wrap gap-2">
            ${brandsData.map((b) => `<a href="/brands/${b.slug}/" class="px-3 py-1.5 rounded-xl bg-[#070c14] border border-slate-800 hover:border-cyan-500/40 text-xs font-semibold text-slate-300 hover:text-cyan-400 transition-colors">${escapeHtml(getBrandDisplayName(b.name))}</a>`).join('')}
          </div>
        </div>
      </section>

      <!-- Before & After Repair Restorations -->
      <section class="max-w-7xl mx-auto px-4 space-y-8">
        <div class="text-center space-y-2 max-w-xl mx-auto">
          <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Service Showcase</span>
          <h2 class="text-3xl font-black text-white">Illustrative Finish &amp; Coating Examples</h2>
          <p class="text-slate-400 text-sm">Drag the slider to compare visual examples representing paint preparation and studio finishing.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="space-y-3">
            <h3 class="font-bold text-white text-base md:text-lg">Haval H6 GT Full Body Paint Protection Film (PPF)</h3>
            <p class="text-xs text-slate-400">Before PPF: Factory Maroon Finish &bull; After PPF: Indoor PPF Finish</p>
          </div>
          <div class="space-y-3">
            <h3 class="font-bold text-white text-base md:text-lg">Toyota Land Cruiser PPF &amp; Ceramic Coating</h3>
            <p class="text-xs text-slate-400">Before PPF: Factory Metallic Grey &bull; After PPF: PPF &amp; Ceramic Gloss Finish</p>
          </div>
        </div>
      </section>

      <!-- Customer Testimonials + Workshop Commitments -->
      <section class="bg-[#070c14] border-y border-slate-800/80 py-16 px-4">
        <div class="max-w-7xl mx-auto space-y-12">
          <div class="bg-[#0b121e] border border-cyan-500/20 rounded-3xl p-6 md:p-8 space-y-6">
            <div class="border-b border-slate-800 pb-4">
              <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Independent Workshop Standards</span>
              <h2 class="text-2xl font-black text-white mt-1">HyperTune Workshop Commitments</h2>
              <p class="text-xs text-cyan-400 font-semibold mt-0.5">HyperTune Garage - Islamabad Flagship Hub</p>
            </div>
            <p class="text-slate-300 text-sm leading-relaxed text-justify">
              HyperTune Garage follows structured inspection and approval standards on every job. Our diagnostic bays run multi-brand computerized diagnostic scanners to verify fault data before mechanical work starts. We handle engine diagnostics, AC and auto-electrical repairs, machining support, computerized wheel alignment, and CAD-cut PPF inside our indoor studio bay—with itemized pricing confirmed before work proceeds.
            </p>
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div class="p-4 rounded-2xl bg-[#070c14] border border-slate-800"><span class="text-xl font-black text-cyan-400 block">Sector O-9</span><span class="text-xs font-semibold text-slate-300">Islamabad Flagship Hub</span></div>
              <div class="p-4 rounded-2xl bg-[#070c14] border border-slate-800"><span class="text-xl font-black text-cyan-400 block">CAD Plotter</span><span class="text-xs font-semibold text-slate-300">Indoor PPF Studio Bay</span></div>
              <div class="p-4 rounded-2xl bg-[#070c14] border border-slate-800"><span class="text-xl font-black text-cyan-400 block">Written Quote</span><span class="text-xs font-semibold text-slate-300">Itemized Pre-Work Approval</span></div>
              <div class="p-4 rounded-2xl bg-[#070c14] border border-slate-800"><span class="text-xl font-black text-cyan-400 block">Up to 12 Mo*</span><span class="text-xs font-semibold text-slate-300">Written Parts Warranty</span></div>
            </div>
          </div>

          <div class="space-y-6">
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Verified Google Business Profile</span>
                <h2 class="text-3xl font-black text-white">Customer Google Reviews</h2>
              </div>
              <a href="/testimonials/" class="px-4 py-2 rounded-xl bg-[#0b121e] border border-slate-800 text-slate-300 font-bold text-xs">Read More Google Reviews &rarr;</a>
            </div>
            <div class="bg-[#0b121e] border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div class="space-y-1.5">
                <p class="text-white font-extrabold text-sm">Google Reviews</p>
                <p class="text-slate-400 text-xs">Genuine customer reviews retrieved directly from HyperTune Garage's Google Business Profile.</p>
              </div>
              <a href="${escapeHtml(HYPERTUNE_GOOGLE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-cyan-400 font-bold text-xs shrink-0">View on Google</a>
            </div>
          </div>
        </div>
      </section>

      <!-- 4-Step Service Process & Workshop FAQ Bar -->
      <section class="max-w-7xl mx-auto px-4 space-y-10">
        <div class="text-center space-y-2 max-w-xl mx-auto">
          <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Transparent Workflow</span>
          <h2 class="text-3xl font-black text-white">Our 4-Step Repair &amp; Service Process</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <span class="text-4xl font-black text-cyan-500/30 block">01</span>
            <h3 class="text-base font-bold text-white">Book Appointment</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">Book online or on WhatsApp. Pick a slot that fits your schedule in Islamabad or Rawalpindi.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <span class="text-4xl font-black text-cyan-500/30 block">02</span>
            <h3 class="text-base font-bold text-white">Computer Diagnostic</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">Our technicians run a computerized diagnostic scan and share a clear, itemized quote.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <span class="text-4xl font-black text-cyan-500/30 block">03</span>
            <h3 class="text-base font-bold text-white">Inspection Approval</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">Review inspection photos and diagnostic updates. We start work only after you approve.</p>
          </div>
          <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-3 shadow-lg">
            <span class="text-4xl font-black text-cyan-500/30 block">04</span>
            <h3 class="text-base font-bold text-white">Road Test &amp; Handover</h3>
            <p class="text-slate-400 text-xs leading-relaxed text-justify">We complete post-service checks, confirm written invoice terms, and review applicable parts warranty details.</p>
          </div>
        </div>
        <div class="bg-[#0b121e] border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div>
            <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest block">Got Questions?</span>
            <h3 class="text-white text-lg font-bold mt-1">Workshop Repair, Warranty &amp; Booking FAQs</h3>
            <p class="text-slate-400 text-xs mt-1">Read clear answers on parts options, warranty terms, turnaround times, and booking.</p>
          </div>
          <a href="/faq/" class="px-5 py-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-400 font-bold text-xs hover:bg-slate-800 shrink-0 transition-colors">
            Browse Workshop FAQs &rarr;
          </a>
        </div>
      </section>

      <!-- Workshop Locations -->
      <section class="max-w-7xl mx-auto px-4 space-y-8">
        <div class="text-center space-y-2 max-w-2xl mx-auto">
          <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Visit Our Workshops</span>
          <h2 class="text-3xl font-black text-white">Islamabad &amp; Rawalpindi Locations</h2>
          <p class="text-slate-400 text-sm">Visit our active Islamabad Flagship Hub, or check our upcoming Rawalpindi Hub.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          ${locationsDataSSR.map((loc) => `
            <div class="p-6 rounded-3xl bg-[#0b121e] border border-slate-800 space-y-4 shadow-xl">
              <span class="inline-block bg-cyan-950/70 border border-cyan-500/30 text-cyan-400 px-3 py-1 rounded-full text-xs font-bold uppercase">${escapeHtml(loc.city)} Hub</span>
              <h3 class="text-xl font-bold text-white">${escapeHtml(loc.branchName)}</h3>
              <p class="text-slate-400 text-xs leading-relaxed text-justify">${escapeHtml(loc.address)}</p>
              <div class="flex gap-3 pt-2">
                <a href="tel:${loc.phone.replace(/[^0-9+]/g, '')}" class="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs">Call: ${loc.phone}</a>
                <a href="/locations/${loc.slug}/" class="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-xs">Branch Details &rarr;</a>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Google Map Location -->
      <section class="max-w-7xl mx-auto px-4 space-y-6">
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#0b121e] border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl">
          <div class="space-y-2">
            <span class="text-cyan-400 font-bold text-xs uppercase tracking-widest">Workshop Navigation &amp; Pin</span>
            <h2 class="text-2xl md:text-3xl font-black text-white">Find HyperTune Garage on Google Maps</h2>
            <p class="text-xs text-slate-400 max-w-xl">Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000, Pakistan.</p>
          </div>
          <a href="https://www.google.com/maps?cid=17560337124718439273&amp;g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF&amp;hl=en&amp;gl=PK&amp;source=embed" target="_blank" rel="noopener noreferrer" class="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-xs shrink-0">Open in Google Maps</a>
        </div>
        <div class="rounded-3xl overflow-hidden border border-slate-800 shadow-2xl h-[400px] w-full bg-[#070c14] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <p class="text-white font-black text-base">HyperTune Garage Google Map Location</p>
          <p class="text-slate-400 text-xs">Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation, Islamabad, 44000</p>
          <a href="https://www.google.com/maps?cid=17560337124718439273&amp;g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF&amp;hl=en&amp;gl=PK&amp;source=embed" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-bold text-xs">Open Google Maps App</a>
        </div>
      </section>
    </div>`;
  }

  if (!mainContentHtml) {
    // 404 NOT FOUND PAGE
    mainContentHtml = `
    <main style="max-width:900px;margin:48px auto;padding:0 16px;text-align:center;">
      <span style="display:inline-block;background:rgba(239,68,68,0.1);color:#ef4444;padding:6px 16px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:1px;margin-bottom:16px;">
        ERROR 404 • PAGE NOT FOUND
      </span>
      <h1 style="font-size:42px;font-weight:900;color:#ffffff;margin-bottom:16px;">
        Page Not Found
      </h1>
      <p style="font-size:16px;color:#94a3b8;max-width:600px;margin:0 auto 32px;line-height:1.6;">
        The page you requested does not exist or has moved. Explore our precision automotive services, brand specialists, or workshop locations.
      </p>
      <div style="display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin-bottom:48px;">
        <a href="/" style="background:#06b6d4;color:#030712;padding:12px 24px;border-radius:8px;font-weight:800;text-decoration:none;">Return to Homepage</a>
        <a href="/services/" style="border:1px solid #334155;color:#ffffff;padding:12px 24px;border-radius:8px;font-weight:700;text-decoration:none;">View All Services</a>
      </div>
    </main>`;
  }

  return `
  <div class="min-h-screen bg-[#070b12] text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col justify-between">
    <div class="sticky top-0 z-40">
      ${headerHtml}
    </div>
    <main class="flex-grow">
      ${mainContentHtml}
    </main>
    ${footerHtml}
    <div class="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))] z-40 flex flex-col items-end gap-3 pointer-events-none">
      <button
        type="button"
        aria-label="Back to top"
        title="Back to top"
        aria-hidden="true"
        tabindex="-1"
        class="group relative flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#070b12] border-2 border-cyan-500/60 hover:border-cyan-400 shadow-xl shadow-cyan-500/20 hover:shadow-cyan-400/35 hover:scale-105 active:scale-95 transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b12] motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 opacity-0 translate-y-3 pointer-events-none motion-reduce:translate-y-0"
      >
        <span class="w-full h-full rounded-full overflow-hidden bg-black flex items-center justify-center">
          <img src="/images/hypertune_logo_small.webp" srcset="/images/hypertune_logo_small.webp 1x, /images/hypertune_logo.webp 2x" alt="" aria-hidden="true" width="44" height="44" loading="lazy" decoding="async" class="w-full h-full rounded-full object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
        </span>
        <span aria-hidden="true" class="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 border-2 border-[#070b12] shadow-md flex items-center justify-center transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
          <svg viewBox="0 0 24 24" class="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
        </span>
      </button>
    </div>
  </div>`;
}

export function injectSSRHtml(
  htmlTemplate: string,
  rawPath: string,
  baseUrl: string = 'https://hypertunegarage.pk'
): string {
  const cleanPath = (rawPath.split('?')[0].split('#')[0] || '/').replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';
  const metaInfo = getRouteMetadataAndSchema(cleanPath, baseUrl);
  const ssrBodyHtml = renderSSRBody(cleanPath, baseUrl);

  const schemaScripts = metaInfo.schemas
    .map(
      (s, idx) =>
        `<script type="application/ld+json" id="server-schema-${idx}">\n${JSON.stringify(s, null, 2)}\n</script>`
    )
    .join('\n');

  let updatedHtml = htmlTemplate;

  // Replace Title
  updatedHtml = updatedHtml.replace(/<title>.*?<\/title>/i, `<title>${metaInfo.title}</title>`);

  // Replace Description
  updatedHtml = updatedHtml.replace(
    /<meta\s+name=["']description["'][^>]*>/i,
    `<meta name="description" content="${metaInfo.description.replace(/"/g, '&quot;')}" />`
  );

  // Ensure NO meta keywords tag exists in rendered HTML (Google does not use it)
  updatedHtml = updatedHtml.replace(/<meta\s+name=["']keywords["'][^>]*>\s*/gi, '');

  const isNotFoundPage = Boolean(metaInfo.isNotFound || cleanPath === '/404' || cleanPath === '/404.html');

  // Mark authoritative SSR status on <html> so SEOHead preserves SSR 200 and SSR 404 cleanly during hydration
  updatedHtml = updatedHtml.replace(
    /<html([^>]*)>/i,
    (_m, attrs) => {
      const cleanedAttrs = attrs.replace(/\sdata-ssr-status=["'][^"']*["']/gi, '');
      return `<html${cleanedAttrs} data-ssr-status="${isNotFoundPage ? '404' : '200'}">`;
    }
  );

  // Robots & Canonical tags: 404 or private admin routes omit canonical and set noindex
  if (isNotFoundPage || metaInfo.robots) {
    const robotsValue = metaInfo.robots || 'noindex, follow';
    updatedHtml = updatedHtml.replace(
      /<meta\s+name=["']robots["'][^>]*>/i,
      `<meta name="robots" content="${robotsValue}" />`
    );
    updatedHtml = updatedHtml.replace(/<link\s+rel=["']canonical["'][^>]*>\s*/i, '');
  } else {
    updatedHtml = updatedHtml.replace(
      /<link\s+rel=["']canonical["'][^>]*>/i,
      `<link rel="canonical" href="${metaInfo.canonicalUrl}" />`
    );
  }

  // Replace OpenGraph Title & Desc & Url
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:title["'][^>]*>/i,
    `<meta property="og:title" content="${metaInfo.title.replace(/"/g, '&quot;')}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:description["'][^>]*>/i,
    `<meta property="og:description" content="${metaInfo.description.replace(/"/g, '&quot;')}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:url["'][^>]*>/i,
    `<meta property="og:url" content="${metaInfo.canonicalUrl}" />`
  );
  const normalizedPathForOg = cleanPath.replace(/^\/+|\/+$/g, '');
  const isBlogArticleOg = normalizedPathForOg.startsWith('blog/') && normalizedPathForOg !== 'blog';
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:type["'][^>]*>/i,
    `<meta property="og:type" content="${isBlogArticleOg ? 'article' : 'website'}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:image["'][^>]*>/i,
    `<meta property="og:image" content="${metaInfo.ogImage}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:image:width["'][^>]*>/i,
    `<meta property="og:image:width" content="${metaInfo.ogImageWidth}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:image:height["'][^>]*>/i,
    `<meta property="og:image:height" content="${metaInfo.ogImageHeight}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+property=["']og:image:alt["'][^>]*>/i,
    `<meta property="og:image:alt" content="${escapeHtml(metaInfo.ogImageAlt)}" />`
  );

  // Replace Twitter Title & Desc & Image
  updatedHtml = updatedHtml.replace(
    /<meta\s+name=["']twitter:title["'][^>]*>/i,
    `<meta name="twitter:title" content="${metaInfo.title.replace(/"/g, '&quot;')}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+name=["']twitter:description["'][^>]*>/i,
    `<meta name="twitter:description" content="${metaInfo.description.replace(/"/g, '&quot;')}" />`
  );
  updatedHtml = updatedHtml.replace(
    /<meta\s+name=["']twitter:image["'][^>]*>/i,
    `<meta name="twitter:image" content="${metaInfo.ogImage}" />`
  );

  // Defensively strip any pre-existing SSR JSON-LD schema scripts to prevent duplication
  updatedHtml = updatedHtml.replace(
    /<script[^>]*id=["']server-schema-[^"']*["'][^>]*>[\s\S]*?<\/script>\s*/gi,
    ''
  );

  // Inject Schemas before </head> (use function replacement so '$$$' in priceRange is not mangled)
  if (schemaScripts) {
    updatedHtml = updatedHtml.replace('</head>', () => `${schemaScripts}\n  </head>`);
  }

  // Inject Full SSR Pre-Rendered Semantic HTML inside empty <div id="root"></div> (fail fast if template is populated)
  const rootSlotRegex = /<div id=["']root["']>\s*<\/div>/i;
  if (!rootSlotRegex.test(updatedHtml)) {
    throw new Error(`SSR template root slot missing or already populated for path "${cleanPath}"`);
  }
  updatedHtml = updatedHtml.replace(
    rootSlotRegex,
    () => `<div id="root">${ssrBodyHtml}</div>`
  );

  return updatedHtml;
}
