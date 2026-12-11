// Production static & API server for DIWALI SKYZ (no external dependencies).
// Run `npm run build` first, then `node server.js` (PM2 does this via nimbus.yaml).
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip, gzipSync } from 'node:zlib';
import {
  handleBrochureAccessGet,
  handleBrochureEnquiriesList,
  handleBrochureEnquiryPost,
} from './server/brochureService.js';
import { sendJsonResponse } from './server/httpUtils.js';
import { getClientIp, logError, logInfo, logSecurityEvent } from './server/logger.js';
import { handleSiteVisitPost, handleSiteVisitsList } from './server/siteVisitService.js';

const BASE_DIR = resolve(fileURLToPath(new URL('.', import.meta.url)));
const ROOT = join(BASE_DIR, 'dist');
const INDEX = join(ROOT, 'index.html');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.xml', '.txt', '.svg']);

const KNOWN_SPA_ROUTES = new Set([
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

const SITEMAP_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/floor-plans', changefreq: 'monthly', priority: '0.9' },
  { path: '/gallery', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.9' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms-and-conditions', changefreq: 'yearly', priority: '0.3' },
];

function getRequestOrigin(req) {
  const envUrl = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(envUrl)) {
    return envUrl;
  }
  const rawProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const proto = rawProto === 'https' || rawProto === 'http' ? rawProto : 'http';
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
    return `${proto}://${rawHost}`;
  }
  return `http://${HOST}:${PORT}`;
}

function normalizeSpaRoute(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '').toLowerCase() || '/';
}

const HTML_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob:",
  "frame-src 'self' https://www.google.com https://maps.google.com https://drive.google.com https://*.google.com",
  "connect-src 'self'",
  "object-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

if (!existsSync(INDEX)) {
  console.error(`Build not found: ${INDEX}. Run "npm run build" before starting the server.`);
  process.exit(1);
}

const INDEX_HTML_TEMPLATE = readFileSync(INDEX, 'utf8');

async function isFile(filePath) {
  try {
    return (await stat(filePath)).isFile();
  } catch {
    return false;
  }
}

function sendText(res, status, message, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extraHeaders,
  });
  res.end(message);
}

function pipeStaticStream(filePath, res, options = undefined, useGzip = false) {
  const stream = createReadStream(filePath, options);
  const cleanup = () => {
    if (!stream.destroyed) stream.destroy();
  };

  stream.on('error', (err) => {
    logError(BASE_DIR, 'STATIC_STREAM_ERROR', { error: err.message });
    res.destroy();
  });
  res.on('close', cleanup);

  if (useGzip) {
    const gzipStream = createGzip();
    gzipStream.on('error', (err) => {
      logError(BASE_DIR, 'GZIP_STREAM_ERROR', { error: err.message });
      cleanup();
      res.destroy();
    });
    stream.pipe(gzipStream).pipe(res);
  } else {
    stream.pipe(res);
  }
}

const server = createServer(async (req, res) => {
  const startedAt = Date.now();
  let parsedUrl;
  let pathname;

  try {
    try {
      parsedUrl = new URL(req.url || '/', 'http://localhost');
      pathname = decodeURIComponent(parsedUrl.pathname);
    } catch {
      logSecurityEvent(BASE_DIR, 'MALFORMED_REQUEST_URL', req);
      return sendText(res, 400, 'Bad Request');
    }

    if (pathname === '/api/site-visit' && req.method === 'POST') {
      return await handleSiteVisitPost(req, res, BASE_DIR);
    }

    if (
      (pathname === '/api/site-visits' || pathname === '/api/admin/site-visits') &&
      req.method === 'GET'
    ) {
      return await handleSiteVisitsList(req, res, parsedUrl, BASE_DIR);
    }

    if (pathname === '/api/brochure-enquiry' && req.method === 'POST') {
      return await handleBrochureEnquiryPost(req, res, BASE_DIR);
    }

    if (pathname === '/api/brochure/access' && (req.method === 'GET' || req.method === 'HEAD')) {
      return await handleBrochureAccessGet(req, res, parsedUrl, BASE_DIR);
    }

    if (
      (pathname === '/api/brochure-enquiries' || pathname === '/api/admin/brochure-enquiries') &&
      req.method === 'GET'
    ) {
      return await handleBrochureEnquiriesList(req, res, parsedUrl, BASE_DIR);
    }

    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJsonResponse(res, 200, { status: 'ok', project: 'DIWALI SKYZ' });
    }

    if (pathname.startsWith('/api/')) {
      return sendJsonResponse(res, 404, { success: false, message: 'API route not found.' });
    }

    if (
      pathname === '/brochure' ||
      pathname.startsWith('/brochure/') ||
      pathname === '/private' ||
      pathname.startsWith('/private/') ||
      pathname === '/data' ||
      pathname.startsWith('/data/') ||
      pathname === '/server' ||
      pathname.startsWith('/server/')
    ) {
      logSecurityEvent(BASE_DIR, 'PROTECTED_PATH_PROBE', req, { pathname });
      return sendJsonResponse(res, 403, {
        success: false,
        message: 'Direct access to protected resources is disabled.',
      });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return sendText(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD, POST' });
    }

    if (pathname.includes('\\') || pathname.includes('\0')) {
      logSecurityEvent(BASE_DIR, 'BLOCKED_SUSPICIOUS_PATH', req, { pathname });
      return sendText(res, 404, 'Not Found');
    }

    if (pathname === '/robots.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
      const origin = getRequestOrigin(req);
      const robotsBody = [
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
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': Buffer.byteLength(robotsBody, 'utf8'),
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      });
      return req.method === 'HEAD' ? res.end() : res.end(robotsBody);
    }

    if (pathname === '/sitemap.xml' && (req.method === 'GET' || req.method === 'HEAD')) {
      const origin = getRequestOrigin(req);
      const lastmod = '2026-12-11';
      const xmlBody = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...SITEMAP_ROUTES.map(
          (item) =>
            `  <url>\n    <loc>${origin}${item.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
        ),
        '</urlset>',
        '',
      ].join('\n');
      res.writeHead(200, {
        'Content-Type': 'application/xml; charset=utf-8',
        'Content-Length': Buffer.byteLength(xmlBody, 'utf8'),
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      });
      return req.method === 'HEAD' ? res.end() : res.end(xmlBody);
    }

    let file = join(ROOT, pathname);
    const insideRoot = file === ROOT || file.startsWith(ROOT + sep);
    const hidden = pathname.split('/').some((part) => part.startsWith('.'));
    if (!insideRoot || hidden) {
      logSecurityEvent(BASE_DIR, 'BLOCKED_HIDDEN_OR_TRAVERSAL_PATH', req, { pathname });
      return sendText(res, 404, 'Not Found');
    }

    let statusCode = 200;
    if (!(await isFile(file))) {
      if (
        pathname.startsWith('/assets/') ||
        pathname.startsWith('/images/') ||
        pathname.startsWith('/videos/') ||
        pathname.startsWith('/brochure/') ||
        TYPES[extname(pathname).toLowerCase()]
      ) {
        return sendText(res, 404, 'Not Found');
      }
      if (!KNOWN_SPA_ROUTES.has(normalizeSpaRoute(pathname))) {
        statusCode = 404;
      }
      file = INDEX;
    }

    const ext = extname(file).toLowerCase();
    const fileStat = await stat(file);
    const headers = {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Accept-Ranges': 'bytes',
      'Cache-Control':
        file === INDEX
          ? 'no-cache'
          : file.startsWith(join(ROOT, 'assets') + sep)
            ? 'public, max-age=31536000, immutable'
            : 'public, max-age=604800',
    };

    if (file === INDEX) {
      headers['Content-Security-Policy'] = HTML_CSP;
      const origin = getRequestOrigin(req);
      const normalized = normalizeSpaRoute(pathname);
      const canonicalRoute =
        normalized === '/overview' || normalized === '/home' || normalized === '/index.html'
          ? '/'
          : normalized;

      let html = INDEX_HTML_TEMPLATE
        .replace('<meta property="og:url" content="/" />', `<meta property="og:url" content="${origin}${statusCode === 200 ? canonicalRoute : '/'}" />`)
        .replaceAll('"/images/hero-twins-day.webp"', `"${origin}/images/hero-twins-day.webp"`);

      if (statusCode === 404) {
        headers['X-Robots-Tag'] = 'noindex, follow';
        headers['Cache-Control'] = 'no-store';
        html = html.replace(
          '<meta name="robots" content="index, follow" />',
          '<meta name="robots" content="noindex, follow" />'
        );
      } else {
        html = html.replace(
          '</head>',
          `  <link rel="canonical" href="${origin}${canonicalRoute}" />\n  </head>`
        );
      }

      const htmlBuf = Buffer.from(html, 'utf8');
      const gzipHtml = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
      headers.Vary = 'Accept-Encoding';
      if (gzipHtml) {
        const gz = gzipSync(htmlBuf);
        headers['Content-Encoding'] = 'gzip';
        headers['Content-Length'] = gz.length;
        res.writeHead(statusCode, headers);
        return req.method === 'HEAD' ? res.end() : res.end(gz);
      }
      headers['Content-Length'] = htmlBuf.length;
      res.writeHead(statusCode, headers);
      return req.method === 'HEAD' ? res.end() : res.end(htmlBuf);
    }

    if (req.headers['x-forwarded-proto'] === 'https') {
      headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
    }

    // Support HTTP Range requests for smooth MP4 seeking
    const range = req.headers.range;
    if (range && (req.method === 'GET' || req.method === 'HEAD') && ext === '.mp4') {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(Number(match[2]), fileStat.size - 1) : fileStat.size - 1;
        if (start <= end && start < fileStat.size) {
          res.writeHead(206, {
            ...headers,
            'Content-Range': `bytes ${start}-${end}/${fileStat.size}`,
            'Content-Length': end - start + 1,
          });
          if (req.method === 'HEAD') return res.end();
          return pipeStaticStream(file, res, { start, end }, false);
        }
      }
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${fileStat.size}` });
      return res.end();
    }

    const gzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE.has(ext)) headers.Vary = 'Accept-Encoding';
    if (gzip) headers['Content-Encoding'] = 'gzip';
    else headers['Content-Length'] = fileStat.size;

    res.writeHead(statusCode, headers);
    if (req.method === 'HEAD') return res.end();

    return pipeStaticStream(file, res, undefined, gzip);
  } catch (err) {
    logError(BASE_DIR, 'SERVER_UNHANDLED_REQUEST_ERROR', {
      ip: getClientIp(req),
      method: req.method,
      pathname: pathname || req.url,
      durationMs: Date.now() - startedAt,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    if (!res.headersSent) {
      if ((pathname || '').startsWith('/api/')) {
        return sendJsonResponse(res, 500, { success: false, message: 'Internal server error.' });
      }
      return sendText(res, 500, 'Internal Server Error');
    }
    res.destroy();
  }
});

server.on('error', (err) => {
  logError(BASE_DIR, 'SERVER_STARTUP_ERROR', { error: err.message });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logError(BASE_DIR, 'UNHANDLED_REJECTION', {
    error: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on('uncaughtException', (err) => {
  logError(BASE_DIR, 'UNCAUGHT_EXCEPTION', { error: err.message, stack: err.stack });
  process.exit(1);
});

const shutdown = (signal) => {
  logInfo(BASE_DIR, 'SERVER_SHUTDOWN', { signal });
  server.close(() => process.exit(0));
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

server.listen(PORT, HOST, () => {
  logInfo(BASE_DIR, 'SERVER_STARTED', { root: ROOT, url: `http://${HOST}:${PORT}` });
});
