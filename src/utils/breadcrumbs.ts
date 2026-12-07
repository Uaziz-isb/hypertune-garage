import { normalizeCanonicalUrl } from './canonical';
import { PageId } from '../types';

export interface BreadcrumbItem {
  label: string;
  path: string;
  page: PageId;
}

const CORE_BREADCRUMB_MAP: Record<string, [PageId, string]> = {
  '/about/': ['about', 'About Us'],
  '/services/': ['services', 'Services'],
  '/brands/': ['brands', 'Brand Specialists'],
  '/locations/': ['locations', 'Workshop Locations'],
  '/blog/': ['blog', 'Blog'],
  '/gallery/': ['gallery', 'Gallery'],
  '/testimonials/': ['testimonials', 'Customer Testimonials'],
  '/faq/': ['faq', 'FAQ'],
  '/contact/': ['contact', 'Contact Us'],
  '/book-appointment/': ['booking', 'Book Appointment'],
  '/warranty-specs/': ['warranty', 'Warranty & Service Terms'],
  '/privacy-policy/': ['privacy', 'Privacy Policy'],
  '/terms-conditions/': ['terms', 'Terms & Conditions'],
  '/sitemap/': ['sitemap', 'HTML Sitemap'],
};

const DETAIL_PARENT_MAP: Record<
  'services' | 'brands' | 'locations' | 'blog',
  { label: string; path: string; page: PageId; detailPage: PageId }
> = {
  services: { label: 'Services', path: '/services/', page: 'services', detailPage: 'service-detail' },
  brands: { label: 'Brand Specialists', path: '/brands/', page: 'brands', detailPage: 'brand-detail' },
  locations: { label: 'Workshop Locations', path: '/locations/', page: 'locations', detailPage: 'location-detail' },
  blog: { label: 'Blog', path: '/blog/', page: 'blog', detailPage: 'blog-post' },
};

export function normalizeBreadcrumbPath(rawPath: string): string {
  const cleaned = (rawPath.split('?')[0].split('#')[0] || '/').replace(/\/{2,}/g, '/');
  const trimmed = cleaned.replace(/^\/+|\/+$/g, '').toLowerCase();
  return trimmed ? `/${trimmed}/` : '/';
}

export function getCoreBreadcrumbs(rawPath: string): BreadcrumbItem[] {
  const normalized = normalizeBreadcrumbPath(rawPath);
  const entry = CORE_BREADCRUMB_MAP[normalized];
  if (!entry) return [];
  return [
    { label: 'Home', path: '/', page: 'home' },
    { label: entry[1], path: normalized, page: entry[0] },
  ];
}

export function buildDetailBreadcrumbs(
  category: 'services' | 'brands' | 'locations' | 'blog',
  itemLabel: string,
  slug: string
): BreadcrumbItem[] {
  const parent = DETAIL_PARENT_MAP[category];
  return [
    { label: 'Home', path: '/', page: 'home' },
    { label: parent.label, path: parent.path, page: parent.page },
    { label: itemLabel, path: `/${category}/${slug}/`, page: parent.detailPage },
  ];
}

export function buildBreadcrumbListSchema(
  items: BreadcrumbItem[],
  baseUrl: string = 'https://hypertunegarage.pk',
  includeContext: boolean = true
) {
  if (!items || items.length <= 1) {
    return null;
  }

  const schema: Record<string, unknown> = {
    ...(includeContext ? { '@context': 'https://schema.org' } : {}),
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      item: normalizeCanonicalUrl(item.path, baseUrl),
    })),
  };

  return schema;
}
