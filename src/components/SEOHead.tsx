import React, { useEffect } from 'react';
import { trackPageView, initGA } from '../utils/analytics';
import { normalizeCanonicalUrl, toAbsoluteImageUrl } from '../utils/canonical';
import { buildAutoRepairSchema } from '../utils/serviceSchema';
import {
  DEFAULT_OG_IMAGE,
  resolveOgImageMetadata,
} from '../utils/ogImageMeta';

declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
    GA_MEASUREMENT_ID?: string;
  }
}

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string; // Maintained for backwards compatibility but not rendered to DOM
  canonicalUrl?: string;
  path?: string;
  ogImage?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageAlt?: string;
  robots?: string;
  noCanonical?: boolean;
  schema?: object | object[];
}

const normalizeSeoPath = (p: string): string =>
  (p.split('?')[0].split('#')[0] || '/').replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';

let initialClientPath: string | null =
  typeof window !== 'undefined' ? normalizeSeoPath(window.location.pathname) : null;
let clientHasNavigated = false;

export function markClientNavigation(): void {
  clientHasNavigated = true;
}

export const SEOHead: React.FC<SEOProps> = ({
  title = 'HyperTune Garage | PPF, Detailing, Diagnostics & Tuneup',
  description = 'HyperTune Garage is an Automotive Workshop for PPF, Detailing, Diagnostics, Tune-up, Repair & Care Services Serving Islamabad & Rawalpindi.',
  canonicalUrl,
  path = '/',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageWidth,
  ogImageHeight,
  ogImageAlt,
  robots,
  noCanonical = false,
  schema,
}) => {
  useEffect(() => {
    initGA();
    trackPageView(path, title);
  }, [path, title]);

  useEffect(() => {
    const setMeta = (attr: string, key: string, val: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };
    const clearSchemas = () => {
      document
        .querySelectorAll('script[id^="server-schema-"], script[id^="json-ld-schema"]')
        .forEach((el) => el.remove());
    };

    const normalizedPath = normalizeSeoPath(path);
    const windowPath =
      typeof window !== 'undefined' ? normalizeSeoPath(window.location.pathname) : normalizedPath;
    const shouldOmitCanonical = Boolean(
      noCanonical || (robots && robots.toLowerCase().includes('noindex'))
    );

    if (!clientHasNavigated && initialClientPath !== null) {
      if (windowPath !== initialClientPath || normalizedPath !== initialClientPath) {
        clientHasNavigated = true;
      } else {
        const ssrStatus = document.documentElement.getAttribute('data-ssr-status');
        const hasServerSchema = Boolean(document.getElementById('server-schema-0'));

        if (ssrStatus === '404' && shouldOmitCanonical) {
          document.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
          clearSchemas();
          setMeta('name', 'robots', robots || 'noindex, follow');
          return;
        }

        if ((ssrStatus === '200' || (!ssrStatus && hasServerSchema)) && !shouldOmitCanonical) {
          return;
        }
      }
    }

    document.title = title;
    setMeta('name', 'description', description);
    setMeta(
      'name',
      'robots',
      robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    document.querySelector('meta[name="keywords"]')?.remove();

    const targetCanonicalUrl = normalizeCanonicalUrl(canonicalUrl || path, 'https://hypertunegarage.pk');
    const resolvedOgImage = toAbsoluteImageUrl(ogImage, 'https://hypertunegarage.pk');
    const resolvedOgMeta = resolveOgImageMetadata(
      resolvedOgImage,
      ogImageAlt || title.split(' | ')[0]
    );
    const isBlogArticle = normalizedPath.startsWith('/blog/') && normalizedPath !== '/blog';

    if (shouldOmitCanonical) {
      document.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
    } else {
      let canonicalTag = document.querySelector('link[rel="canonical"]');
      if (!canonicalTag) {
        canonicalTag = document.createElement('link');
        canonicalTag.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalTag);
      }
      canonicalTag.setAttribute('href', targetCanonicalUrl);
    }

    const ogEntries: [string, string][] = [
      ['og:title', title],
      ['og:description', description],
      ['og:url', targetCanonicalUrl],
      ['og:type', isBlogArticle ? 'article' : 'website'],
      ['og:image', resolvedOgImage],
      ['og:image:width', String(ogImageWidth ?? resolvedOgMeta.width)],
      ['og:image:height', String(ogImageHeight ?? resolvedOgMeta.height)],
      ['og:image:alt', resolvedOgMeta.alt],
      ['og:site_name', 'HyperTune Garage'],
      ['twitter:card', 'summary_large_image'],
      ['twitter:title', title],
      ['twitter:description', description],
      ['twitter:image', resolvedOgImage],
    ];

    ogEntries.forEach(([key, val]) => {
      setMeta(key[0] === 't' ? 'name' : 'property', key, val || '');
    });

    clearSchemas();

    if (!shouldOmitCanonical) {
      const finalSchema = schema || buildAutoRepairSchema(resolvedOgImage);
      const schemaList = Array.isArray(finalSchema) ? finalSchema : [finalSchema];

      schemaList.forEach((schemaItem, idx) => {
        const scriptTag = document.createElement('script');
        scriptTag.id = schemaList.length === 1 ? 'json-ld-schema' : `json-ld-schema-${idx}`;
        scriptTag.type = 'application/ld+json';
        scriptTag.text = JSON.stringify(schemaItem);
        document.head.appendChild(scriptTag);
      });
    }
  }, [title, description, canonicalUrl, path, ogImage, ogImageWidth, ogImageHeight, ogImageAlt, robots, noCanonical, schema]);

  return null;
};

