import { getSiteRoutes } from './routes';

export const CANONICAL_SITEMAP_BASE_URL = 'https://hypertunegarage.pk';

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXml(baseUrl: string = CANONICAL_SITEMAP_BASE_URL): string {
  const cleanBaseUrl = baseUrl.replace(/\/+$/, '');
  const routes = getSiteRoutes();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
`;

  for (const route of routes) {
    const rawLoc = route.path === '/' ? `${cleanBaseUrl}/` : `${cleanBaseUrl}${route.path}`;
    const loc = escapeXml(rawLoc);
    xml += `  <url>
    <loc>${loc}</loc>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>
`;
  }

  xml += `</urlset>\n`;
  return xml;
}
