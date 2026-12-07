import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { getSiteRoutes } from '../src/utils/routes';

interface AuditIssue {
  type: 'error' | 'warning' | 'info';
  category: string;
  route: string;
  message: string;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractHeadMetaValues(html: string): Map<string, string[]> {
  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  const headHtml = headMatch ? headMatch[1] : html;
  const metaMap = new Map<string, string[]>();

  const metaTags = headHtml.matchAll(/<meta\b[^>]*>/gi);
  for (const tagMatch of metaTags) {
    const attrs: Record<string, string> = {};
    const attrMatches = tagMatch[0].matchAll(/([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g);
    for (const am of attrMatches) {
      const key = am[1].toLowerCase();
      const val = am[2] !== undefined ? am[2] : am[3] || '';
      attrs[key] = decodeHtmlEntities(val).trim();
    }
    const metaKey = attrs.property || attrs.name;
    if (metaKey && Object.prototype.hasOwnProperty.call(attrs, 'content')) {
      const existing = metaMap.get(metaKey) || [];
      existing.push(attrs.content);
      metaMap.set(metaKey, existing);
    }
  }

  return metaMap;
}

async function runSeoAndPerformanceAudit() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const routes = getSiteRoutes();
  const issues: AuditIssue[] = [];

  console.log('======================================================================');
  console.log('🏁 HYPERTUNE GARAGE — STRICT PRODUCTION SEO, PERFORMANCE & ASSET AUDIT');
  console.log('======================================================================\n');

  // 1. Robots.txt Audit
  console.log('📋 1. Auditing robots.txt & Crawl Directives...');
  const robotsPath = path.join(distDir, 'robots.txt');
  const publicRobotsPath = path.resolve(process.cwd(), 'public/robots.txt');
  const activeRobotsPath = fs.existsSync(robotsPath) ? robotsPath : publicRobotsPath;

  if (!fs.existsSync(activeRobotsPath)) {
    issues.push({
      type: 'error',
      category: 'Robots.txt',
      route: '/robots.txt',
      message: 'robots.txt file is missing from dist/ and public/!',
    });
  } else {
    const robotsContent = fs.readFileSync(activeRobotsPath, 'utf-8');
    if (!robotsContent.includes('Sitemap:')) {
      issues.push({
        type: 'error',
        category: 'Robots.txt',
        route: '/robots.txt',
        message: 'robots.txt is missing Sitemap declaration.',
      });
    }
    if (!robotsContent.includes('User-agent:')) {
      issues.push({
        type: 'error',
        category: 'Robots.txt',
        route: '/robots.txt',
        message: 'robots.txt is missing User-agent declaration.',
      });
    }
    console.log('   ✅ robots.txt is present and declares User-agent and Sitemap.');
  }

  // 2. Sitemap XML Audit
  console.log('\n🗺️  2. Auditing sitemap.xml & Index Coverage...');
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const publicSitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml');
  const activeSitemapPath = fs.existsSync(sitemapPath) ? sitemapPath : publicSitemapPath;

  if (!fs.existsSync(activeSitemapPath)) {
    issues.push({
      type: 'error',
      category: 'Sitemap',
      route: '/sitemap.xml',
      message: 'sitemap.xml is missing from dist/ and public/!',
    });
  } else {
    const sitemapContent = fs.readFileSync(activeSitemapPath, 'utf-8');
    const urlMatches = [...sitemapContent.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    console.log(`   ✅ sitemap.xml contains ${urlMatches.length} indexable URLs.`);

    if (urlMatches.length !== routes.length) {
      issues.push({
        type: 'warning',
        category: 'Sitemap',
        route: '/sitemap.xml',
        message: `Sitemap URL count (${urlMatches.length}) does not match total registered routes (${routes.length}).`,
      });
    }

    urlMatches.forEach((u) => {
      if (!u.startsWith('https://hypertunegarage.pk')) {
        issues.push({
          type: 'error',
          category: 'Sitemap',
          route: u,
          message: `Sitemap contains non-canonical or non-HTTPS URL: ${u}`,
        });
      }
    });
  }

  // 3. Asset & Image File Formats Audit
  console.log('\n🖼️  3. Auditing Static Asset Formats & Optimization...');
  const imageDir = path.resolve(process.cwd(), 'public/images');
  if (fs.existsSync(imageDir)) {
    const imgFiles = fs.readdirSync(imageDir);
    let legacyFormatCount = 0;
    for (const file of imgFiles) {
      const ext = path.extname(file).toLowerCase();
      if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
        legacyFormatCount++;
        issues.push({
          type: 'error',
          category: 'Image Format',
          route: `/images/${file}`,
          message: `Unoptimized legacy format (${ext}) found in production assets. Must be WebP or SVG.`,
        });
      }
    }
    if (legacyFormatCount === 0) {
      console.log(`   ✅ All ${imgFiles.length} image assets are in modern WebP / SVG format.`);
    }
  }

  // 4. Bundle Size & JavaScript/CSS Performance Budget
  console.log('\n⚡ 4. Auditing JavaScript & CSS Bundle Sizes...');
  const assetsDir = path.join(distDir, 'assets');
  if (fs.existsSync(assetsDir)) {
    const assetFiles = fs.readdirSync(assetsDir);
    let totalJsBytes = 0;
    let totalCssBytes = 0;

    for (const file of assetFiles) {
      const fullPath = path.join(assetsDir, file);
      const stat = fs.statSync(fullPath);
      if (file.endsWith('.js')) {
        totalJsBytes += stat.size;
        // Individual chunk threshold: 350KB uncompressed
        if (stat.size > 350 * 1024) {
          issues.push({
            type: 'warning',
            category: 'Bundle Size',
            route: `/assets/${file}`,
            message: `Large JS chunk detected: ${(stat.size / 1024).toFixed(1)} KB`,
          });
        }
      } else if (file.endsWith('.css')) {
        totalCssBytes += stat.size;
        if (stat.size > 100 * 1024) {
          issues.push({
            type: 'warning',
            category: 'CSS Size',
            route: `/assets/${file}`,
            message: `CSS file exceeds 100 KB: ${(stat.size / 1024).toFixed(1)} KB`,
          });
        }
      }
    }

    console.log(`   ✅ Total JavaScript Assets: ${(totalJsBytes / 1024).toFixed(1)} KB`);
    console.log(`   ✅ Total CSS Assets:        ${(totalCssBytes / 1024).toFixed(1)} KB`);
  }

  // 5. Deep Route-by-Route HTML, Metadata, Headings, and Schema Audit
  console.log(`\n🔍 5. Performing Deep Audit on all ${routes.length} pre-rendered HTML routes...`);

  const seenTitles = new Map<string, string>();
  const seenCanonical = new Map<string, string>();
  const seenDescriptions = new Map<string, string>();

  let totalImagesAudited = 0;
  let totalImagesMissingAlt = 0;
  let totalImagesMissingDimensions = 0;
  let totalSchemasAudited = 0;
  let routesPassingOgChecks = 0;
  const verifiedOgImages = new Map<string, { width: number; height: number } | null>();
  const OG_IMAGE_BASE_URL = 'https://hypertunegarage.pk/images/';
  const publicImagesDir = path.resolve(process.cwd(), 'public/images');
  const REQUIRED_SINGLE_META_KEYS = [
    'og:title',
    'og:description',
    'og:type',
    'og:url',
    'og:site_name',
    'og:image',
    'og:image:width',
    'og:image:height',
    'og:image:alt',
    'twitter:card',
    'twitter:title',
    'twitter:description',
    'twitter:image',
  ];

  for (const route of routes) {
    const cleanRoutePath = route.path.replace(/^\/+|\/+$/g, '');
    const htmlFilePath = cleanRoutePath
      ? path.join(distDir, cleanRoutePath, 'index.html')
      : path.join(distDir, 'index.html');

    if (!fs.existsSync(htmlFilePath)) {
      issues.push({
        type: 'error',
        category: 'Pre-rendering',
        route: route.path,
        message: `Missing pre-rendered static HTML file at ${htmlFilePath}`,
      });
      continue;
    }

    const html = fs.readFileSync(htmlFilePath, 'utf-8');

    // A. Title Tag Audit
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';

    if (!title) {
      issues.push({
        type: 'error',
        category: 'Title',
        route: route.path,
        message: 'Missing or empty <title> tag.',
      });
    } else {
      if (seenTitles.has(title)) {
        issues.push({
          type: 'error',
          category: 'Duplicate Title',
          route: route.path,
          message: `Duplicate title: "${title}" (Already used on ${seenTitles.get(title)})`,
        });
      } else {
        seenTitles.set(title, route.path);
      }

      if (title.length < 25) {
        issues.push({
          type: 'warning',
          category: 'Title Length',
          route: route.path,
          message: `Title is too short (${title.length} chars): "${title}"`,
        });
      }
    }

    // B. Meta Description Audit
    const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["'](.*?)["']/i);
    const desc = descMatch ? descMatch[1].trim() : '';

    if (!desc) {
      issues.push({
        type: 'error',
        category: 'Meta Description',
        route: route.path,
        message: 'Missing <meta name="description"> tag.',
      });
    } else {
      if (seenDescriptions.has(desc)) {
        issues.push({
          type: 'warning',
          category: 'Duplicate Description',
          route: route.path,
          message: `Duplicate meta description (Also on ${seenDescriptions.get(desc)})`,
        });
      } else {
        seenDescriptions.set(desc, route.path);
      }
    }

    // C. Canonical URL Audit
    const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["'](.*?)["']/i);
    const canonical = canonicalMatch ? canonicalMatch[1].trim() : '';

    if (!canonical) {
      issues.push({
        type: 'error',
        category: 'Canonical',
        route: route.path,
        message: 'Missing canonical link tag.',
      });
    } else {
      const expectedCanonical =
        route.path === '/'
          ? 'https://hypertunegarage.pk/'
          : `https://hypertunegarage.pk${route.path}`;

      if (canonical !== expectedCanonical) {
        issues.push({
          type: 'warning',
          category: 'Canonical Mismatch',
          route: route.path,
          message: `Canonical URL "${canonical}" does not match expected "${expectedCanonical}".`,
        });
      }

      if (seenCanonical.has(canonical)) {
        issues.push({
          type: 'error',
          category: 'Duplicate Canonical',
          route: route.path,
          message: `Duplicate canonical URL "${canonical}" on ${seenCanonical.get(canonical)}`,
        });
      } else {
        seenCanonical.set(canonical, route.path);
      }
    }

    // D. JSON-LD Structured Data Schema Audit
    const schemaMatches = [...html.matchAll(/<script type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    if (schemaMatches.length === 0) {
      issues.push({
        type: 'warning',
        category: 'Structured Data',
        route: route.path,
        message: 'No JSON-LD schema found on page.',
      });
    } else {
      totalSchemasAudited += schemaMatches.length;
      for (const sm of schemaMatches) {
        try {
          const parsed = JSON.parse(sm[1].trim());
          if (!parsed['@context'] || !parsed['@type']) {
            issues.push({
              type: 'warning',
              category: 'Structured Data',
              route: route.path,
              message: 'JSON-LD schema is missing @context or @type.',
            });
          }
        } catch {
          issues.push({
            type: 'error',
            category: 'Structured Data',
            route: route.path,
            message: 'Invalid JSON in JSON-LD schema tag.',
          });
        }
      }
    }

    // E. DOM Semantic Structure & SSR Body Content
    const rootMatch = html.match(/<div id=["']root["']>([\s\S]*?)<\/div>/i);
    if (!rootMatch || rootMatch[1].trim().length < 100) {
      issues.push({
        type: 'error',
        category: 'SSR Prerendering',
        route: route.path,
        message: 'Body content is empty or unrendered in <div id="root">!',
      });
    }

    // Heading tags
    const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
    if (h1Matches.length === 0) {
      issues.push({
        type: 'warning',
        category: 'Headings (H1)',
        route: route.path,
        message: 'No <h1> heading found on page.',
      });
    }

    // Image alt and dimension attributes
    const imgMatches = [...html.matchAll(/<img\b([^>]*)>/gi)];
    for (const im of imgMatches) {
      totalImagesAudited++;
      const imgAttrs = im[1];
      const hasAlt = /alt=["'][^"']*["']/i.test(imgAttrs);
      const hasWidth = /width=["']?\d+["']?/i.test(imgAttrs);
      const hasHeight = /height=["']?\d+["']?/i.test(imgAttrs);

      if (!hasAlt) {
        totalImagesMissingAlt++;
        issues.push({
          type: 'warning',
          category: 'Image Alt Tag',
          route: route.path,
          message: `Image missing alt attribute: ${im[0].slice(0, 80)}`,
        });
      }

      if (!hasWidth || !hasHeight) {
        totalImagesMissingDimensions++;
      }
    }

    // F. Open Graph & Twitter Metadata Validation
    const headMeta = extractHeadMetaValues(html);
    let routeOgErrors = 0;
    const addOgError = (field: string, message: string) => {
      routeOgErrors++;
      issues.push({
        type: 'error',
        category: `Open Graph (${field})`,
        route: route.path,
        message,
      });
    };

    // Check duplicates & presence across required OG / Twitter tags
    for (const metaKey of REQUIRED_SINGLE_META_KEYS) {
      const vals = headMeta.get(metaKey) || [];
      if (vals.length === 0) {
        addOgError(metaKey, `Missing required <meta> tag "${metaKey}".`);
      } else if (vals.length > 1) {
        addOgError(metaKey, `Duplicate <meta> tag "${metaKey}" found (${vals.length} instances).`);
      } else if (!vals[0]) {
        addOgError(metaKey, `Empty content for <meta> tag "${metaKey}".`);
      }
    }

    const expectedCanonicalForOg =
      route.path === '/'
        ? 'https://hypertunegarage.pk/'
        : `https://hypertunegarage.pk${route.path}`;
    const isBlogArticleRoute = route.path.startsWith('/blog/') && route.path !== '/blog/';
    const expectedOgType = isBlogArticleRoute ? 'article' : 'website';

    const ogTypeVals = headMeta.get('og:type') || [];
    if (ogTypeVals.length === 1 && ogTypeVals[0] !== expectedOgType) {
      addOgError(
        'og:type',
        `Expected og:type="${expectedOgType}", got "${ogTypeVals[0]}".`
      );
    }

    const ogUrlVals = headMeta.get('og:url') || [];
    if (ogUrlVals.length === 1 && ogUrlVals[0] !== expectedCanonicalForOg) {
      addOgError(
        'og:url',
        `og:url "${ogUrlVals[0]}" does not match canonical "${expectedCanonicalForOg}".`
      );
    }

    const ogImageVals = headMeta.get('og:image') || [];
    const ogImageWidthVals = headMeta.get('og:image:width') || [];
    const ogImageHeightVals = headMeta.get('og:image:height') || [];
    const ogImageAltVals = headMeta.get('og:image:alt') || [];
    const twitterImageVals = headMeta.get('twitter:image') || [];

    if (ogImageVals.length === 1 && ogImageVals[0]) {
      const ogImageUrl = ogImageVals[0];
      if (!ogImageUrl.startsWith(OG_IMAGE_BASE_URL)) {
        addOgError(
          'og:image',
          `og:image "${ogImageUrl}" must start with "${OG_IMAGE_BASE_URL}".`
        );
      } else {
        const relativeImgPath = ogImageUrl.slice(OG_IMAGE_BASE_URL.length).split('?')[0];
        const diskImagePath = path.resolve(publicImagesDir, relativeImgPath);
        if (!diskImagePath.startsWith(publicImagesDir + path.sep) || !fs.existsSync(diskImagePath)) {
          addOgError('og:image', `og:image asset does not exist on disk: ${diskImagePath}`);
        } else {
          let imgDims = verifiedOgImages.get(diskImagePath);
          if (imgDims === undefined) {
            try {
              const meta = await sharp(diskImagePath).metadata();
              imgDims =
                meta.width && meta.height ? { width: meta.width, height: meta.height } : null;
            } catch {
              imgDims = null;
            }
            verifiedOgImages.set(diskImagePath, imgDims);
          }

          if (!imgDims) {
            addOgError('og:image', `Unable to read image dimensions from disk: ${relativeImgPath}`);
          } else {
            if (
              ogImageWidthVals.length === 1 &&
              ogImageWidthVals[0] !== String(imgDims.width)
            ) {
              addOgError(
                'og:image:width',
                `og:image:width=${ogImageWidthVals[0]} does not match actual disk width=${imgDims.width} (${relativeImgPath}).`
              );
            }
            if (
              ogImageHeightVals.length === 1 &&
              ogImageHeightVals[0] !== String(imgDims.height)
            ) {
              addOgError(
                'og:image:height',
                `og:image:height=${ogImageHeightVals[0]} does not match actual disk height=${imgDims.height} (${relativeImgPath}).`
              );
            }
          }
        }

        if (
          relativeImgPath !== 'hypertune_logo.webp' &&
          ogImageAltVals.length === 1 &&
          ogImageAltVals[0] === 'HyperTune Garage Official Logo'
        ) {
          addOgError(
            'og:image:alt',
            `Stale logo og:image:alt used with non-logo image (${relativeImgPath}).`
          );
        }
      }

      if (twitterImageVals.length === 1 && twitterImageVals[0] !== ogImageUrl) {
        addOgError(
          'twitter:image',
          `twitter:image "${twitterImageVals[0]}" does not match og:image "${ogImageUrl}".`
        );
      }
    }

    if (routeOgErrors === 0) {
      routesPassingOgChecks++;
    }
  }

  // Summary Metrics & Reporting
  console.log('\n======================================================================');
  console.log('📊 AUDIT SUMMARY & METRICS');
  console.log('======================================================================');
  console.log(`Total Pages Audited:               ${routes.length}`);
  console.log(`Unique Titles:                     ${seenTitles.size}/${routes.length}`);
  console.log(`Unique Meta Descriptions:          ${seenDescriptions.size}/${routes.length}`);
  console.log(`Unique Canonical URLs:             ${seenCanonical.size}/${routes.length}`);
  console.log(`Routes Passing Open Graph Checks:  ${routesPassingOgChecks}/${routes.length}`);
  console.log(`Unique OG Images Verified On Disk: ${verifiedOgImages.size}`);
  console.log(`JSON-LD Schema Blocks Validated:   ${totalSchemasAudited}`);
  console.log(`Images Evaluated in SSR:           ${totalImagesAudited}`);
  console.log(`Images Missing Alt Attributes:     ${totalImagesMissingAlt}`);
  console.log(`Images Missing Explicit Sizes:     ${totalImagesMissingDimensions}`);

  const errors = issues.filter((i) => i.type === 'error');
  const warnings = issues.filter((i) => i.type === 'warning');
  const infos = issues.filter((i) => i.type === 'info');

  if (errors.length === 0 && warnings.length === 0) {
    console.log(`\nAudit Result: 0 issues found (Clean)`);
  } else {
    console.log(`\nIssues Summary:`);
    if (errors.length > 0) console.log(`  Errors:   ${errors.length}`);
    if (warnings.length > 0) console.log(`  Warnings: ${warnings.length}`);
    if (infos.length > 0) console.log(`  Infos:    ${infos.length}`);
  }

  if (errors.length > 0) {
    console.log('\n🔴 CRITICAL ERRORS:');
    errors.forEach((e, idx) => {
      console.log(`  ${idx + 1}. [${e.category}] ${e.route} - ${e.message}`);
    });
  }

  if (warnings.length > 0) {
    console.log('\n🟡 WARNINGS:');
    warnings.slice(0, 10).forEach((w, idx) => {
      console.log(`  ${idx + 1}. [${w.category}] ${w.route} - ${w.message}`);
    });
  }

  console.log('\n======================================================================');
  if (errors.length === 0) {
    console.log('🌟 PASSING: 100% CLEAN AUDIT — ALL PRODUCTION BENCHMARKS MET');
    console.log('======================================================================\n');
  } else {
    console.log('❌ BUILD FAILED: Critical SEO/Performance errors detected.');
    console.log('======================================================================\n');
    process.exit(1);
  }
}

runSeoAndPerformanceAudit().catch((err) => {
  console.error('Audit execution error:', err);
  process.exit(1);
});
