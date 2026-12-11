export const KNOWN_SPA_ROUTES = new Set([
  '/',
  '/overview',
  '/home',
  '/index.html',
  '/about',
  '/gallery',
  '/floor-plans',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
]);

export const SITEMAP_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/floor-plans', changefreq: 'monthly', priority: '0.9' },
  { path: '/gallery', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.9' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms-and-conditions', changefreq: 'yearly', priority: '0.3' },
];

export function getRequestOrigin(req, fallbackOrigin = 'http://127.0.0.1:3000') {
  const envUrl = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(envUrl)) {
    return envUrl;
  }

  const vercelProdUrl = String(process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim();
  const rawProto = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const proto = rawProto === 'https' || rawProto === 'http' ? rawProto : process.env.VERCEL ? 'https' : 'http';
  const rawHost = String(
    req.headers?.['x-forwarded-host'] || req.headers?.host || vercelProdUrl || ''
  )
    .split(',')[0]
    .trim();

  if (/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
    return `${proto}://${rawHost}`;
  }
  return fallbackOrigin;
}

export function normalizeSpaRoute(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '').toLowerCase() || '/';
}

export function buildRobotsTxt(origin) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /private/',
    'Disallow: /data/',
    'Disallow: /server/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildSitemapXml(origin, lastmod = '2026-12-11') {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...SITEMAP_ROUTES.map(
      (item) =>
        `  <url>\n    <loc>${origin}${item.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');
}

export function sendRobotsResponse(req, res, fallbackOrigin) {
  const origin = getRequestOrigin(req, fallbackOrigin);
  const body = buildRobotsTxt(origin);
  res.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body, 'utf8'),
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  });
  return req.method === 'HEAD' ? res.end() : res.end(body);
}

export function sendSitemapResponse(req, res, fallbackOrigin) {
  const origin = getRequestOrigin(req, fallbackOrigin);
  const body = buildSitemapXml(origin);
  res.writeHead(200, {
    'Content-Type': 'application/xml; charset=utf-8',
    'Content-Length': Buffer.byteLength(body, 'utf8'),
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  });
  return req.method === 'HEAD' ? res.end() : res.end(body);
}
