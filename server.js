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
import { DEFAULT_SITE_URL, NOT_FOUND_META, ROUTE_META } from './server/routeMeta.js';
import {
  KNOWN_SPA_ROUTES,
  getRequestOrigin,
  normalizeSpaRoute,
  sendRobotsResponse,
  sendSitemapResponse,
} from './server/seoRoutes.js';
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
  '.m3u8': 'application/vnd.apple.mpegurl',
  '.ts': 'video/mp2t',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.xml', '.txt', '.svg']);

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
      return sendRobotsResponse(req, res, `http://${HOST}:${PORT}`);
    }

    if (pathname === '/sitemap.xml' && (req.method === 'GET' || req.method === 'HEAD')) {
      return sendSitemapResponse(req, res, `http://${HOST}:${PORT}`);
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
      const origin = getRequestOrigin(req, `http://${HOST}:${PORT}`);
      const normalized = normalizeSpaRoute(pathname);
      const canonicalRoute =
        normalized === '/overview' || normalized === '/home' || normalized === '/index.html'
          ? '/'
          : normalized;
      const routeMeta = statusCode === 404 ? NOT_FOUND_META : ROUTE_META[canonicalRoute] || ROUTE_META['/'];
      const pageUrl = `${origin}${statusCode === 404 ? '/' : canonicalRoute}`;

      const escapeAttr = (value) =>
        String(value)
          .replaceAll('&', '&amp;')
          .replaceAll('"', '&quot;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;');

      let html = INDEX_HTML_TEMPLATE
        .replaceAll(DEFAULT_SITE_URL, origin)
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(routeMeta.title)}</title>`)
        .replace(
          /<meta name="description" content="[^"]*"\s*\/>/,
          `<meta name="description" content="${escapeAttr(routeMeta.description)}" />`
        )
        .replace(
          /<meta name="robots" content="[^"]*"\s*\/>/,
          `<meta name="robots" content="${escapeAttr(routeMeta.robots)}" />`
        )
        .replace(
          /<meta property="og:url" content="[^"]*"\s*\/>/,
          `<meta property="og:url" content="${escapeAttr(pageUrl)}" />`
        )
        .replace(
          /<meta property="og:title" content="[^"]*"\s*\/>/,
          `<meta property="og:title" content="${escapeAttr(routeMeta.title)}" />`
        )
        .replace(
          /<meta property="og:description" content="[^"]*"\s*\/>/,
          `<meta property="og:description" content="${escapeAttr(routeMeta.description)}" />`
        )
        .replace(
          /<meta name="twitter:url" content="[^"]*"\s*\/>/,
          `<meta name="twitter:url" content="${escapeAttr(pageUrl)}" />`
        )
        .replace(
          /<meta name="twitter:title" content="[^"]*"\s*\/>/,
          `<meta name="twitter:title" content="${escapeAttr(routeMeta.title)}" />`
        )
        .replace(
          /<meta name="twitter:description" content="[^"]*"\s*\/>/,
          `<meta name="twitter:description" content="${escapeAttr(routeMeta.description)}" />`
        );

      if (statusCode === 404) {
        headers['X-Robots-Tag'] = 'noindex, follow';
        headers['Cache-Control'] = 'no-store';
        html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>\n?/, '');
      } else {
        html = html.replace(
          /<link rel="canonical" href="[^"]*"\s*\/>/,
          `<link rel="canonical" href="${escapeAttr(pageUrl)}" />`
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
