import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CANONICAL_ORIGIN = 'https://hypertunegarage.pk';

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
  });
}

function requestUrl(targetBase, routePath) {
  const parsed = new URL(targetBase);
  const client = parsed.protocol === 'https:' ? https : http;
  const headers = parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost'
    ? { Host: 'hypertunegarage.pk', 'X-Forwarded-Proto': 'https' }
    : {};

  return new Promise((resolve, reject) => {
    const req = client.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: routePath,
        method: 'GET',
        headers,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode || 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function waitForHealth(baseUrl, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await requestUrl(baseUrl, '/api/health/');
      if (res.statusCode === 200) return;
    } catch {
      // Wait for server bind
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${baseUrl}/api/health/`);
}

function loadCanonicalPathsFromSitemap() {
  const sitemapPath = path.resolve(process.cwd(), 'dist/sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error('dist/sitemap.xml not found. Run "npm run build" first.');
  }
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1].trim());
  if (locs.length === 0) {
    throw new Error('dist/sitemap.xml contains 0 <loc> entries.');
  }
  return locs.map((loc) => new URL(loc).pathname);
}

function loadLegacyRedirects() {
  const vercelPath = path.resolve(process.cwd(), 'vercel.json');
  const vercel = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  return (vercel.redirects || []).filter(
    (r) => typeof r.source === 'string' && !r.source.includes('*') && !r.source.includes(':')
  );
}

async function run() {
  const paths = loadCanonicalPathsFromSitemap();
  const redirects = loadLegacyRedirects();
  const retiredPaths = [
    '/locations/islamabad-workshop-g8/',
    '/locations/islamabad-workshop-i9/',
    '/services/hybrid-ev-battery-services/',
    '/blog/what-is-ecu-remapping-stage-1-stage-2-pakistan/',
    '/blog/car-maintenance-pakistan-summer-heat/',
  ];

  let targetBase = (process.env.BASE_URL || '').trim().replace(/\/+$/, '');
  let serverProc = null;

  if (!targetBase) {
    const serverBundle = path.resolve(process.cwd(), '.server/server.cjs');
    if (!fs.existsSync(serverBundle)) {
      throw new Error('.server/server.cjs not found. Run "npm run build" first.');
    }
    const port = await getFreePort();
    targetBase = `http://127.0.0.1:${port}`;
    const env = { ...process.env, PORT: String(port), NODE_ENV: 'production' };
    delete env.VERCEL;
    serverProc = spawn(process.execPath, [serverBundle], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    await waitForHealth(targetBase);
  }

  try {
    console.log(`Verifying ${paths.length} canonical routes, ${redirects.length} redirects, and ${retiredPaths.length} retired 404 routes against ${targetBase}...\n`);

    const titles = new Map();
    let failCount = 0;

    for (const routePath of paths) {
      const res = await requestUrl(targetBase, routePath);
      const is200 = res.statusCode === 200;

      const titleMatch = res.body.match(/<title>(.*?)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : '';
      const hasTitle = title.length > 5;
      const isTitleUnique = hasTitle && !titles.has(title);
      if (hasTitle && !titles.has(title)) {
        titles.set(title, routePath);
      }

      const canonicalMatch = res.body.match(/<link\s+rel=["']canonical["']\s+href=["'](.*?)["']/i);
      const canonical = canonicalMatch ? canonicalMatch[1].trim() : '';
      const expectedCanonical = routePath === '/' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${routePath}`;
      const hasDoubleSlash = canonical ? /https?:\/\/[^/]+\/\/+/.test(canonical) : true;
      const canonicalOk = canonical === expectedCanonical && !hasDoubleSlash;

      const h1Match = res.body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      const hasH1 = Boolean(h1Match && h1Match[1].replace(/<[^>]+>/g, '').trim().length > 0);

      const passed = is200 && hasTitle && isTitleUnique && canonicalOk && hasH1;
      if (!passed) {
        failCount++;
        console.error(`FAIL ${routePath}: status=${res.statusCode} hasTitle=${hasTitle} uniqueTitle=${isTitleUnique} canonical=${canonical} expected=${expectedCanonical} hasH1=${hasH1}`);
      }
    }

    for (const redir of redirects) {
      const res = await requestUrl(targetBase, redir.source);
      const location = String(res.headers.location || '');
      const ok = res.statusCode === 301 && location.endsWith(redir.destination);
      if (!ok) {
        failCount++;
        console.error(`FAIL redirect ${redir.source}: status=${res.statusCode} location=${location} expected=${redir.destination}`);
      }
    }

    const slashRes = await requestUrl(targetBase, '/about');
    if (slashRes.statusCode !== 301 || !String(slashRes.headers.location || '').endsWith('/about/')) {
      failCount++;
      console.error(`FAIL trailing-slash /about: status=${slashRes.statusCode} location=${slashRes.headers.location}`);
    }

    for (const retiredPath of retiredPaths) {
      const res = await requestUrl(targetBase, retiredPath);
      const hasNoindex = /<meta\s+name=["']robots["']\s+content=["']noindex,\s*follow["']/i.test(res.body);
      const hasCanonical = /<link\s+rel=["']canonical["']/i.test(res.body);
      if (res.statusCode !== 404 || !hasNoindex || hasCanonical) {
        failCount++;
        console.error(`FAIL retired ${retiredPath}: status=${res.statusCode} hasNoindex=${hasNoindex} hasCanonical=${hasCanonical}`);
      }
    }

    console.log(`Canonical routes checked: ${paths.length}`);
    console.log(`Legacy redirects checked: ${redirects.length} (+ trailing-slash check)`);
    console.log(`Retired 404 routes checked: ${retiredPaths.length}`);
    console.log(`Failures: ${failCount}`);

    if (failCount > 0) {
      process.exit(1);
    }
  } finally {
    if (serverProc) {
      serverProc.kill('SIGTERM');
      await new Promise((r) => setTimeout(r, 250));
    }
  }
}

run().catch((err) => {
  console.error('Verification script failed:', err);
  process.exit(1);
});
