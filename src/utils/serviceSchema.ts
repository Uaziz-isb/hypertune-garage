import { toAbsoluteImageUrl, toIsoDate } from './canonical';
import { buildDetailBreadcrumbs, buildBreadcrumbListSchema } from './breadcrumbs';

export interface ServiceSchemaInput {
  slug: string;
  title: string;
  shortDesc: string;
  priceRange: string;
  subServices: string[];
  image: string;
}

export interface WebPageSchemaInput {
  url: string;
  name: string;
  description: string;
  image?: string;
  baseUrl?: string;
}

export interface BrandSchemaInput {
  slug: string;
  name: string;
  heroImage: string;
  seo: {
    title: string;
    description: string;
  };
}

export interface LocationSchemaInput {
  slug: string;
  branchName: string;
  image: string;
  isOperational: boolean;
  address?: string;
  statusNotice?: string;
  seo?: {
    title?: string;
    description?: string;
  };
}

export interface BlogPostSchemaInput {
  slug: string;
  title: string;
  excerpt: string;
  featuredImage?: string;
  publishedDate: string;
  author: {
    name: string;
  };
}

export const CANONICAL_BUSINESS_IMAGE_PATH = '/images/hypertune_logo.webp';

export function buildAutoRepairSchema(
  _ogImage?: string,
  baseUrl: string = 'https://hypertunegarage.pk'
) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const canonicalBusinessImage = toAbsoluteImageUrl(CANONICAL_BUSINESS_IMAGE_PATH, cleanBase);
  const businessUrl = `${cleanBase}/`;

  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: 'HyperTune Garage',
    description:
      'HyperTune Garage provides PPF, Ceramic Coating, Car Detailing, Vehicle Diagnostics, Engine Tune-up, Auto Repair & Maintenance Services in Islamabad and serving Rawalpindi.',
    image: canonicalBusinessImage,
    logo: {
      '@type': 'ImageObject',
      url: canonicalBusinessImage,
    },
    '@id': `${cleanBase}/#business`,
    url: businessUrl,
    sameAs: [
      'https://www.facebook.com/profile.php?id=61589327521589',
      'https://www.instagram.com/hyper.tunegarage',
      'https://www.tiktok.com/@hypertune.garage',
      'https://www.youtube.com/@HyperTuneGarage',
      'https://www.google.com/maps?cid=17560337124718439273',
    ],
    telephone: '+923330177717',
    priceRange: '$$$',
    areaServed: [
      { '@type': 'City', name: 'Islamabad' },
      { '@type': 'City', name: 'Rawalpindi' },
    ],
    knowsAbout: [
      'PPF Islamabad',
      'Ceramic Coating Islamabad',
      'Car Detailing Islamabad',
      'Vehicle Diagnostics Islamabad',
      'Auto Workshop Islamabad',
      'Engine Tune-up Islamabad',
      'Car Oil Change Islamabad',
      'Car Maintenance Islamabad',
      'Auto Repair Islamabad',
      'PPF Rawalpindi',
      'Car Care Rawalpindi',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Shop 1-G, Ground Floor, Central Ave, O-9 Block E Police Foundation',
      addressLocality: 'Islamabad',
      addressRegion: 'PK-IS',
      postalCode: '44000',
      addressCountry: 'PK',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 33.5622113,
      longitude: 73.1345365,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '10:00',
        closes: '22:00',
      },
    ],
  };
}

export function buildWebSiteSchema(baseUrl: string = 'https://hypertunegarage.pk') {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const siteUrl = `${cleanBase}/`;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${cleanBase}/#website`,
    name: 'HyperTune Garage',
    url: siteUrl,
    inLanguage: 'en',
    description:
      'HyperTune Garage is an Automotive Workshop for PPF, Detailing, Diagnostics, Tune-up, Repair & Care Services Serving Islamabad & Rawalpindi.',
    publisher: {
      '@type': 'AutoRepair',
      '@id': `${cleanBase}/#business`,
      name: 'HyperTune Garage',
      url: siteUrl,
    },
  };
}

export function buildWebPageSchema({
  url,
  name,
  description,
  image,
  baseUrl = 'https://hypertunegarage.pk',
}: WebPageSchemaInput) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const siteUrl = `${cleanBase}/`;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url,
    url,
    name,
    description,
    inLanguage: 'en',
    ...(image
      ? {
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: toAbsoluteImageUrl(image, cleanBase),
          },
        }
      : {}),
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${cleanBase}/#website`,
      name: 'HyperTune Garage',
      url: siteUrl,
    },
    about: {
      '@type': 'AutoRepair',
      '@id': `${cleanBase}/#business`,
      name: 'HyperTune Garage',
      url: siteUrl,
    },
    publisher: {
      '@type': 'AutoRepair',
      '@id': `${cleanBase}/#business`,
      name: 'HyperTune Garage',
      url: siteUrl,
    },
  };
}

export function buildServiceSchema(
  service: ServiceSchemaInput,
  baseUrl: string = 'https://hypertunegarage.pk'
) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const serviceUrl = `${cleanBase}/services/${service.slug}/`;
  const serviceImage = toAbsoluteImageUrl(service.image, cleanBase);
  const priceNums = service.priceRange.replace(/,/g, '').match(/\d+/g)?.map(Number) || [];
  const priceSpecification =
    priceNums.length >= 2
      ? { '@type': 'PriceSpecification', priceCurrency: 'PKR', minPrice: priceNums[0], maxPrice: priceNums[1] }
      : priceNums.length === 1
        ? { '@type': 'PriceSpecification', priceCurrency: 'PKR', price: priceNums[0] }
        : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${serviceUrl}#service`,
    name: service.title,
    url: serviceUrl,
    serviceType: service.subServices.join(', '),
    image: serviceImage,
    provider: {
      '@type': 'AutoRepair',
      '@id': `${cleanBase}/#business`,
      name: 'HyperTune Garage',
      url: `${cleanBase}/`,
    },
    areaServed: [
      { '@type': 'City', name: 'Islamabad' },
      { '@type': 'City', name: 'Rawalpindi' },
    ],
    description: service.shortDesc,
    offers: {
      '@type': 'Offer',
      url: serviceUrl,
      priceCurrency: 'PKR',
      ...(priceSpecification ? { priceSpecification } : {}),
    },
  };
}

export function buildServiceDetailSchemas(
  service: ServiceSchemaInput,
  baseUrl: string = 'https://hypertunegarage.pk'
): object[] {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const serviceImage = toAbsoluteImageUrl(service.image, cleanBase);
  const breadcrumbSchema = buildBreadcrumbListSchema(
    buildDetailBreadcrumbs('services', service.title, service.slug),
    cleanBase,
    true
  );

  return [
    buildAutoRepairSchema(undefined, cleanBase),
    buildServiceSchema({ ...service, image: serviceImage }, cleanBase),
    ...(breadcrumbSchema ? [breadcrumbSchema] : []),
  ];
}

export function buildBrandDetailSchemas(
  brand: BrandSchemaInput,
  baseUrl: string = 'https://hypertunegarage.pk'
): object[] {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const brandUrl = `${cleanBase}/brands/${brand.slug}/`;
  const brandImage = toAbsoluteImageUrl(brand.heroImage, cleanBase);
  const breadcrumbSchema = buildBreadcrumbListSchema(
    buildDetailBreadcrumbs('brands', brand.name, brand.slug),
    cleanBase,
    true
  );

  return [
    buildAutoRepairSchema(undefined, cleanBase),
    buildWebPageSchema({
      url: brandUrl,
      name: brand.seo.title,
      description: brand.seo.description,
      image: brandImage,
      baseUrl: cleanBase,
    }),
    ...(breadcrumbSchema ? [breadcrumbSchema] : []),
  ];
}

export function buildLocationDetailSchemas(
  loc: LocationSchemaInput,
  baseUrl: string = 'https://hypertunegarage.pk'
): object[] {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const locUrl = `${cleanBase}/locations/${loc.slug}/`;
  const locImage = toAbsoluteImageUrl(loc.image, cleanBase);
  const locTitle = loc.seo?.title || `${loc.branchName} | HyperTune Garage`;
  const locDesc =
    loc.seo?.description ||
    loc.statusNotice ||
    `${loc.branchName} - ${loc.address || 'Islamabad & Rawalpindi'}`;
  const breadcrumbSchema = buildBreadcrumbListSchema(
    buildDetailBreadcrumbs('locations', loc.branchName, loc.slug),
    cleanBase,
    true
  );

  const webPageSchema = buildWebPageSchema({
    url: locUrl,
    name: loc.isOperational ? locTitle : 'HyperTune Garage - Rawalpindi Hub (Coming Soon)',
    description: locDesc,
    image: locImage,
    baseUrl: cleanBase,
  });

  if (loc.isOperational) {
    return [
      buildAutoRepairSchema(undefined, cleanBase),
      webPageSchema,
      ...(breadcrumbSchema ? [breadcrumbSchema] : []),
    ];
  }

  return [
    webPageSchema,
    ...(breadcrumbSchema ? [breadcrumbSchema] : []),
  ];
}

export function buildBlogPostSchemas(
  post: BlogPostSchemaInput,
  baseUrl: string = 'https://hypertunegarage.pk'
): object[] {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const postUrl = `${cleanBase}/blog/${post.slug}/`;
  const postImage = toAbsoluteImageUrl(post.featuredImage || '', cleanBase);
  const isoDate = toIsoDate(post.publishedDate);
  const breadcrumbSchema = buildBreadcrumbListSchema(
    buildDetailBreadcrumbs('blog', post.title, post.slug),
    cleanBase,
    true
  );

  return [
    buildAutoRepairSchema(undefined, cleanBase),
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `${postUrl}#article`,
      url: postUrl,
      inLanguage: 'en',
      headline: post.title,
      description: post.excerpt,
      image: postImage,
      datePublished: isoDate,
      dateModified: isoDate,
      author: {
        '@type': 'Organization',
        name: post.author.name,
        url: `${cleanBase}/`,
      },
      publisher: {
        '@type': 'AutoRepair',
        '@id': `${cleanBase}/#business`,
        name: 'HyperTune Garage',
        url: `${cleanBase}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${cleanBase}/images/hypertune_logo.webp`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': postUrl,
      },
    },
    ...(breadcrumbSchema ? [breadcrumbSchema] : []),
  ];
}
