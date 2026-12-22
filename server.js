import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { getAppConfig, loadEnvFile } from './backend/config.js';
import { createErpConnector, timingSafeEqualStr } from './backend/erp-connector.js';
import { DatabaseUnavailableError, createMySQLStorage } from './backend/storage-mysql.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY_BYTES = 32 * 1024; // 32 KB
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_LEADS = 20;
const AUTH_LOCKOUT_MAX_FAILS = 30;
const AUTH_FAIL_DB_LOG_CAP = 5;
const IDEMPOTENCY_TTL_MS = 15 * 60 * 1000;
const MAX_MAP_ENTRIES = 10_000;
const IDEMPOTENCY_KEY_REGEX = /^[A-Za-z0-9._:-]{1,128}$/;
const LOOPBACK_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

const BLOCKED_PREFIXES = [
  '/backend/',
  '/deploy/',
  '/data/',
  '/app/',
  '/components/',
  '/config/',
  '/hooks/',
  '/layouts/',
  '/lib/',
  '/services/',
  '/styles/',
  '/utils/',
  '/node_modules/',
];

const BLOCKED_EXACT = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/next.config.mjs',
  '/eslint.config.mjs',
  '/postcss.config.mjs',
  '/jsconfig.json',
  '/vercel.json',
  '/agents.md',
  '/readme.md',
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.m3u8': 'application/vnd.apple.mpegurl',
  '.ts': 'video/mp2t',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.txt', '.xml', '.svg', '.m3u8']);
const VIDEO_EXTS = new Set(['.mp4', '.webm']);

const BASE_SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

const HTML_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; media-src 'self' blob:; frame-src 'self' https://www.google.com https://maps.google.com https://drive.google.com https://*.google.com; connect-src 'self' https://projects.advaityaprojects.com https://www.google-analytics.com https://region1.google-analytics.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";

const API_CORS_ALLOW_METHODS = 'GET, POST, OPTIONS';
const API_CORS_ALLOW_HEADERS =
  'Content-Type, Accept, Authorization, X-Project-Key, X-API-Key, X-Admin-Token, Idempotency-Key';
const LOCALHOST_ORIGIN_REGEX = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;
function buildAllowedOrigins(config) {
  const allowed = new Set();
  const addOrigin = (raw) => {
    if (!raw) return;
    try {
      const url = new URL(raw);
      allowed.add(url.origin.toLowerCase());
    } catch {
      // Ignore malformed origin entries
    }
  };

  if (config.liveSiteUrl) {
    addOrigin(config.liveSiteUrl);
    try {
      const parsed = new URL(config.liveSiteUrl);
      const altHost = parsed.hostname.startsWith('www.')
        ? parsed.hostname.slice(4)
        : `www.${parsed.hostname}`;
      addOrigin(`${parsed.protocol}//${altHost}${parsed.port ? `:${parsed.port}` : ''}`);
    } catch {
      // Ignore malformed liveSiteUrl
    }
  }

  for (const extra of config.corsAllowedOrigins || []) {
    addOrigin(extra);
  }
  return allowed;
}

function normalizeIp(raw) {
  const ip = String(raw || '').trim();
  if (!ip) return '';
  return ip.startsWith('::ffff:') ? ip.slice(7) : ip;
}

function getClientIp(req, trustedProxySet) {
  const socketIp = String(req.socket?.remoteAddress || '0.0.0.0').trim();
  const normalizedSocket = normalizeIp(socketIp);
  const isTrustedProxy =
    trustedProxySet.has(socketIp) || trustedProxySet.has(normalizedSocket);

  if (isTrustedProxy) {
    const realIp = String(req.headers['x-real-ip'] || '').trim();
    if (realIp) return normalizeIp(realIp);

    const xff = String(req.headers['x-forwarded-for'] || '').trim();
    if (xff) {
      const chain = xff
        .split(',')
        .map((part) => normalizeIp(part))
        .filter(Boolean);
      // Walk from rightmost entry to prevent leftmost header spoofing
      for (let i = chain.length - 1; i >= 0; i -= 1) {
        if (!trustedProxySet.has(chain[i])) {
          return chain[i];
        }
      }
      if (chain.length > 0) return chain[chain.length - 1];
    }
  }

  return normalizedSocket || '0.0.0.0';
}

function parseByteRange(rangeHeader, fileSize) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader || '').trim());
  if (!match) return null;
  const [, startStr, endStr] = match;
  if (!startStr && !endStr) return null;

  let start;
  let end;
  if (!startStr) {
    const suffixLen = Number.parseInt(endStr, 10);
    if (!Number.isSafeInteger(suffixLen) || suffixLen <= 0) return null;
    start = Math.max(0, fileSize - suffixLen);
    end = fileSize - 1;
  } else {
    start = Number.parseInt(startStr, 10);
    end = endStr ? Number.parseInt(endStr, 10) : fileSize - 1;
  }

  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= fileSize ||
    end < start
  ) {
    return null;
  }

  return { start, end: Math.min(fileSize - 1, end) };
}

function streamFileSafely(filePath, res, { start, end, encoding = null } = {}) {
  const readOpts =
    typeof start === 'number' && typeof end === 'number' ? { start, end } : undefined;
  const source = fs.createReadStream(filePath, readOpts);
  const streams = [source];

  if (encoding === 'br') {
    streams.push(zlib.createBrotliCompress());
  } else if (encoding === 'gzip') {
    streams.push(zlib.createGzip());
  }
  streams.push(res);

  pipeline(streams, (err) => {
    if (!err) return;
    if (!res.headersSent) {
      sendJson(res, 500, { success: false, error: 'Failed to read static resource.' });
    } else if (!res.destroyed) {
      res.destroy();
    }
  });
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  const body = Buffer.from(JSON.stringify(data), 'utf8');
  res.writeHead(statusCode, {
    ...BASE_SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': body.length,
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const contentLength = Number.parseInt(String(req.headers['content-length'] || ''), 10);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      req.resume();
      const err = new Error('Payload too large.');
      err.statusCode = 413;
      reject(err);
      return;
    }

    const chunks = [];
    let total = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        settled = true;
        chunks.length = 0;
        const err = new Error('Payload too large.');
        err.statusCode = 413;
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          const err = new Error('JSON payload must be an object.');
          err.statusCode = 400;
          reject(err);
          return;
        }
        resolve(parsed);
      } catch {
        const err = new Error('Invalid JSON payload.');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function resolveStaticRoot(rootDir, configuredDir) {
  const candidates = [configuredDir, 'out', 'dist', 'public']
    .filter(Boolean)
    .map((dir) => path.resolve(rootDir, dir));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }
  return path.resolve(rootDir, configuredDir || 'out');
}

function isBlockedStaticPath(pathname) {
  const lower = pathname.toLowerCase();
  const segments = lower.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.'))) return true;
  if (BLOCKED_EXACT.has(lower)) return true;
  if (BLOCKED_PREFIXES.some((prefix) => lower === prefix.slice(0, -1) || lower.startsWith(prefix))) {
    return true;
  }
  if (lower.endsWith('.sql') || lower.endsWith('.md')) return true;
  return false;
}

function safeResolveFile(staticRoot, relPath) {
  const cleanRel = relPath.replace(/^\/+/, '');
  const resolved = path.resolve(staticRoot, cleanRel);
  if (resolved !== staticRoot && !resolved.startsWith(`${staticRoot}${path.sep}`)) {
    return null;
  }
  return resolved;
}

function findStaticFile(staticRoot, pathname) {
  const normalized = pathname === '/' ? '/index.html' : pathname.replace(/\/+$/, '');
  const candidates = [];

  if (path.extname(normalized)) {
    candidates.push(normalized);
  } else {
    candidates.push(`${normalized}.html`);
    candidates.push(`${normalized}/index.html`);
    candidates.push(normalized);
  }

  for (const rel of candidates) {
    const abs = safeResolveFile(staticRoot, rel);
    if (!abs) continue;
    try {
      const stat = fs.statSync(abs);
      if (stat.isFile()) {
        return { filePath: abs, stat, statusCode: 200 };
      }
    } catch {
      // try next candidate
    }
  }

  const notFoundPath = safeResolveFile(staticRoot, '404.html');
  if (notFoundPath && fs.existsSync(notFoundPath)) {
    return { filePath: notFoundPath, stat: fs.statSync(notFoundPath), statusCode: 404 };
  }

  return null;
}

function getCacheControlHeader(pathname, ext) {
  if (pathname === '/robots.txt' || pathname === '/sitemap.xml') {
    return 'public, max-age=3600';
  }
  if (pathname.startsWith('/_next/static/') || pathname.startsWith('/fonts/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (ext === '.html') {
    return 'public, max-age=0, must-revalidate';
  }
  if (
    pathname.startsWith('/images/') ||
    pathname.startsWith('/videos/') ||
    pathname.startsWith('/documents/')
  ) {
    return 'public, max-age=2592000, stale-while-revalidate=86400';
  }
  return 'public, max-age=604800, stale-while-revalidate=86400';
}

export function createAppServer({
  config: providedConfig = null,
  storage: providedStorage = null,
  erp: providedErp = null,
  rootDir = process.cwd(),
} = {}) {
  loadEnvFile(rootDir);
  const config = providedConfig || getAppConfig();
  const storage = providedStorage || createMySQLStorage(config);
  const erp = providedErp || createErpConnector(config, storage);
  const staticRoot = resolveStaticRoot(rootDir, config.staticDir);
  const allowedCorsOrigins = buildAllowedOrigins(config);
  const trustedProxySet = new Set(
    (config.trustedProxyIps || ['127.0.0.1', '::1', '::ffff:127.0.0.1']).flatMap((ip) => [
      ip,
      normalizeIp(ip),
    ])
  );

  function isAllowedCorsOrigin(origin) {
    if (!origin) return false;
    const normalized = String(origin).trim().replace(/\/+$/, '').toLowerCase();
    if (allowedCorsOrigins.has(normalized)) return true;
    if (!config.strictLocalAuth && LOCALHOST_ORIGIN_REGEX.test(normalized)) {
      return true;
    }
    return false;
  }

  function applyApiCorsHeaders(req, res) {
    const origin = String(req.headers.origin || '').trim();
    if (!origin || !isAllowedCorsOrigin(origin)) return false;
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', API_CORS_ALLOW_METHODS);
    res.setHeader('Access-Control-Allow-Headers', API_CORS_ALLOW_HEADERS);
    res.setHeader('Vary', 'Origin');
    return true;
  }

  const leadRateBuckets = new Map();
  const authFailBuckets = new Map();
  const idempotencyCache = new Map();

  function pruneMap(map, windowMs, maxEntries = MAX_MAP_ENTRIES) {
    const cutoff = Date.now() - windowMs;
    for (const [k, v] of map.entries()) {
      if ((v.windowStart || v.createdAt || 0) < cutoff) {
        map.delete(k);
      }
    }
    while (map.size >= maxEntries) {
      const oldestKey = map.keys().next().value;
      if (oldestKey === undefined) break;
      map.delete(oldestKey);
    }
  }

  function isRateLimited(ip) {
    const now = Date.now();
    const entry = leadRateBuckets.get(ip);
    if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
      if (leadRateBuckets.size >= MAX_MAP_ENTRIES) {
        pruneMap(leadRateBuckets, RATE_LIMIT_WINDOW_MS);
      }
      leadRateBuckets.set(ip, { count: 1, windowStart: now });
      return false;
    }
    entry.count += 1;
    return entry.count > RATE_LIMIT_MAX_LEADS;
  }

  function isAuthLockedOut(ip) {
    const now = Date.now();
    const entry = authFailBuckets.get(ip);
    if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
      return false;
    }
    return entry.count >= AUTH_LOCKOUT_MAX_FAILS;
  }

  function recordAuthFailure(ip) {
    const now = Date.now();
    const entry = authFailBuckets.get(ip);
    if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
      if (authFailBuckets.size >= MAX_MAP_ENTRIES) {
        pruneMap(authFailBuckets, RATE_LIMIT_WINDOW_MS);
      }
      authFailBuckets.set(ip, { count: 1, windowStart: now });
      return 1;
    }
    entry.count += 1;
    return entry.count;
  }

  function extractAdminToken(req) {
    const authHeader = String(req.headers.authorization || '').trim();
    if (authHeader.toLowerCase().startsWith('bearer ')) {
      return authHeader.slice(7).trim();
    }
    return String(
      req.headers['x-admin-token'] ||
        req.headers['x-api-key'] ||
        ''
    ).trim();
  }

  function isDirectLoopbackDevRequest(req) {
    if (config.strictLocalAuth) return false;
    if (req.headers['x-forwarded-for'] || req.headers['x-real-ip']) return false;
    const socketIp = String(req.socket?.remoteAddress || '').trim();
    return LOOPBACK_IPS.has(socketIp);
  }

  function authorizeAdmin(req, { requireMaster = false } = {}) {
    const token = extractAdminToken(req);

    if (requireMaster) {
      if (config.masterApiToken && token && timingSafeEqualStr(token, config.masterApiToken)) {
        return { ok: true, mode: 'master_token' };
      }
      if (!config.masterApiToken && isDirectLoopbackDevRequest(req)) {
        return { ok: true, mode: 'loopback_dev' };
      }
      return { ok: false };
    }

    if (config.masterApiToken && token && timingSafeEqualStr(token, config.masterApiToken)) {
      return { ok: true, mode: 'master_token' };
    }
    if (config.adminApiToken && token && timingSafeEqualStr(token, config.adminApiToken)) {
      return { ok: true, mode: 'admin_token' };
    }
    if (!config.adminApiToken && !config.masterApiToken && isDirectLoopbackDevRequest(req)) {
      return { ok: true, mode: 'loopback_dev' };
    }
    return { ok: false };
  }

  function serveStaticFile(req, res, pathname, search = '') {
    if (pathname.includes('\\') || pathname.includes('\0') || isBlockedStaticPath(pathname)) {
      sendJson(res, 404, { success: false, error: 'Not found' });
      return;
    }

    if (pathname === '/overview' || pathname === '/home' || pathname === '/index.html') {
      res.writeHead(308, {
        ...BASE_SECURITY_HEADERS,
        Location: `/${search}`,
      });
      res.end();
      return;
    }

    if (pathname.length > 1 && (pathname.endsWith('/') || pathname.startsWith('//'))) {
      const normalizedSegment = pathname.replace(/^\/+/, '').replace(/\/+$/, '');
      const trimmedPath = normalizedSegment ? `/${normalizedSegment}` : '/';
      if (trimmedPath.startsWith('//') || trimmedPath.startsWith('/\\')) {
        sendJson(res, 400, { success: false, error: 'Invalid path' });
        return;
      }
      res.writeHead(308, {
        ...BASE_SECURITY_HEADERS,
        Location: `${trimmedPath}${search}`,
      });
      res.end();
      return;
    }

    const match = findStaticFile(staticRoot, pathname);
    if (!match) {
      sendJson(res, 404, { success: false, error: 'Not found' });
      return;
    }

    const { filePath, stat, statusCode } = match;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const etag = `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    const cacheControl =
      statusCode === 404 ? 'no-store' : getCacheControlHeader(pathname, ext);

    const headers = {
      ...BASE_SECURITY_HEADERS,
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      ETag: etag,
    };

    if (ext === '.html') {
      headers['Content-Security-Policy'] = HTML_CSP;
    }

    if (statusCode === 200 && req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers);
      res.end();
      return;
    }

    if (VIDEO_EXTS.has(ext)) {
      headers['Accept-Ranges'] = 'bytes';
      const range = req.headers.range;
      if (range) {
        const parsedRange = parseByteRange(range, stat.size);
        if (!parsedRange) {
          res.writeHead(416, {
            ...headers,
            'Content-Range': `bytes */${stat.size}`,
          });
          res.end();
          return;
        }
        const { start, end } = parsedRange;
        res.writeHead(206, {
          ...headers,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Content-Length': end - start + 1,
        });
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        streamFileSafely(filePath, res, { start, end });
        return;
      }

      headers['Content-Length'] = stat.size;
      res.writeHead(statusCode, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      streamFileSafely(filePath, res);
      return;
    }

    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    const canCompress = COMPRESSIBLE_EXTS.has(ext) && stat.size > 1024;

    if (canCompress && acceptEncoding.includes('br')) {
      headers['Content-Encoding'] = 'br';
      headers.Vary = 'Accept-Encoding';
      res.writeHead(statusCode, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      streamFileSafely(filePath, res, { encoding: 'br' });
      return;
    }

    if (canCompress && acceptEncoding.includes('gzip')) {
      headers['Content-Encoding'] = 'gzip';
      headers.Vary = 'Accept-Encoding';
      res.writeHead(statusCode, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      streamFileSafely(filePath, res, { encoding: 'gzip' });
      return;
    }

    headers['Content-Length'] = stat.size;
    res.writeHead(statusCode, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    streamFileSafely(filePath, res);
  }

  async function handleLeadSubmission(req, res, routeProjectKey = null) {
    const ip = getClientIp(req, trustedProxySet);
    if (isRateLimited(ip)) {
      sendJson(res, 429, {
        success: false,
        error: 'Too many requests. Please wait a few minutes and try again.',
      });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      const statusCode = err.statusCode || 400;
      sendJson(
        res,
        statusCode,
        { success: false, error: err.message },
        statusCode === 413 ? { Connection: 'close' } : {}
      );
      return;
    }

    // Silent honeypot sink for automated spam bots
    if (body?.website || body?.companyUrl || body?._hp) {
      sendJson(res, 201, {
        success: true,
        message: 'Thank you! Your inquiry is confirmed.',
      });
      return;
    }

    const headerKey = String(req.headers['x-project-key'] || '').trim().toLowerCase();
    const bodyKey = String(body?.projectKey || '').trim().toLowerCase();
    const paramKey = routeProjectKey ? String(routeProjectKey).trim().toLowerCase() : '';

    if (
      (paramKey && paramKey !== config.projectKey) ||
      (headerKey && headerKey !== config.projectKey) ||
      (bodyKey && bodyKey !== config.projectKey)
    ) {
      sendJson(res, 400, {
        success: false,
        error: 'Invalid projectKey for this Web App.',
      });
      return;
    }

    const fullName = String(body?.fullName || '').trim();
    const phoneRaw = String(body?.phone || '').trim();
    const phoneDigitsOnly = phoneRaw.replace(/\D/g, '');
    const email = String(body?.email || '').trim();

    if (fullName.length < 2 || phoneDigitsOnly.length < 10 || phoneDigitsOnly.length > 15) {
      sendJson(res, 400, {
        success: false,
        error: 'Please enter your full name and a valid 10-digit phone number.',
      });
      return;
    }

    if (email && !EMAIL_REGEX.test(email)) {
      sendJson(res, 400, {
        success: false,
        error: 'Please enter a valid email address.',
      });
      return;
    }

    const rawIdempotencyKey = String(req.headers['idempotency-key'] || '').trim();
    const idempotencyKey = IDEMPOTENCY_KEY_REGEX.test(rawIdempotencyKey) ? rawIdempotencyKey : '';
    if (idempotencyKey) {
      const cached = idempotencyCache.get(`${config.projectKey}:${idempotencyKey}`);
      if (cached && Date.now() - cached.createdAt < IDEMPOTENCY_TTL_MS) {
        sendJson(res, cached.statusCode, cached.payload);
        return;
      }
    }

    const requestOrigin = String(req.headers.origin || '').trim();
    const trustedSourceDomain =
      requestOrigin && isAllowedCorsOrigin(requestOrigin)
        ? requestOrigin
        : config.liveSiteUrl;

    const { deduplicated, lead } = await storage.createLead({
      fullName,
      phone: phoneRaw,
      email,
      minBudget: body?.minBudget,
      maxBudget: body?.maxBudget,
      configuration: body?.configuration,
      possessionStatus: body?.possessionStatus,
      localityPreferences: body?.localityPreferences,
      minFloor: body?.minFloor,
      maxFloor: body?.maxFloor,
      preferredFloor: body?.preferredFloor,
      inquiryType: body?.inquiryType,
      visitDate: body?.visitDate,
      rating: body?.rating,
      notes: body?.notes ?? body?.message,
      sourcePage: body?.sourcePage,
      sourceDomain: trustedSourceDomain,
    });

    if (!deduplicated && config.erpApiUrl) {
      if (config.erpPushAsync) {
        erp.pushLead(lead).catch(() => {});
      } else {
        await erp.pushLead(lead);
      }
    }

    const responsePayload = {
      success: true,
      message: 'Thank you! Your inquiry is confirmed.',
    };

    if (idempotencyKey) {
      if (idempotencyCache.size >= MAX_MAP_ENTRIES) {
        pruneMap(idempotencyCache, IDEMPOTENCY_TTL_MS);
      }
      idempotencyCache.set(`${config.projectKey}:${idempotencyKey}`, {
        statusCode: 201,
        payload: responsePayload,
        createdAt: Date.now(),
      });
    }

    sendJson(res, 201, responsePayload);
  }

  async function handlePortalPull(req, res, pathname, query, routeProjectKey = null) {
    const ip = getClientIp(req, trustedProxySet);
    if (isAuthLockedOut(ip)) {
      sendJson(res, 429, { success: false, error: 'Too many failed authentication attempts.' });
      return;
    }

    if (routeProjectKey && String(routeProjectKey).trim().toLowerCase() !== config.projectKey) {
      sendJson(res, 400, { success: false, error: 'Invalid projectKey for this Web App.' });
      return;
    }

    let body = {};
    if (req.method === 'POST') {
      try {
        body = await readJsonBody(req);
      } catch (err) {
        sendJson(res, err.statusCode || 400, { success: false, error: err.message });
        return;
      }
    }

    const auth = erp.authenticatePortalPull({
      headers: req.headers,
      query,
      body,
    });

    if (!auth.ok) {
      const failCount = recordAuthFailure(ip);
      if (failCount <= AUTH_FAIL_DB_LOG_CAP) {
        storage.recordPullLog({
          status: 401,
          endpoint: pathname,
          method: req.method,
          authMode: auth.reason || 'unauthorized',
          leadsReturned: 0,
          clientIp: ip,
          payload: { reason: auth.reason },
        });
      }
      sendJson(res, 401, { success: false, error: 'Unauthorized' });
      return;
    }

    const startDate = query.start_date || body?.start_date || null;
    const endDate = query.end_date || body?.end_date || null;
    if (startDate && !Number.isFinite(Date.parse(String(startDate)))) {
      sendJson(res, 400, { success: false, error: 'Invalid start_date format.' });
      return;
    }
    if (endDate && !Number.isFinite(Date.parse(String(endDate)))) {
      sendJson(res, 400, { success: false, error: 'Invalid end_date format.' });
      return;
    }
    const limit = query.limit || body?.limit || 200;

    const leads = await storage.pullPortalLeads({ startDate, endDate, limit });
    const formatted = leads.map((lead) => erp.formatPortalLead(lead));

    storage.recordPullLog({
      status: 200,
      endpoint: pathname,
      method: req.method,
      authMode: auth.authMode,
      leadsReturned: formatted.length,
      clientIp: ip,
      payload: { startDate, endDate, count: formatted.length },
    });

    if (config.portalResponseFormat === 'array') {
      sendJson(res, 200, formatted);
      return;
    }

    sendJson(res, 200, {
      success: true,
      project_key: config.projectKey,
      project_id: config.portalClientId,
      project_name: config.projectName,
      count: formatted.length,
      leads: formatted,
    });
  }

  const server = http.createServer(async (req, res) => {
    try {
      let reqUrl;
      let pathname;
      try {
        reqUrl = new URL(req.url || '/', 'http://localhost');
        pathname = decodeURIComponent(reqUrl.pathname);
      } catch {
        sendJson(res, 400, { success: false, error: 'Malformed request URL.' });
        return;
      }
      const query = Object.fromEntries(reqUrl.searchParams.entries());

      if (!pathname.startsWith('/api/')) {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          sendJson(res, 405, { success: false, error: 'Method not allowed' });
          return;
        }
        serveStaticFile(req, res, pathname, reqUrl.search);
        return;
      }

      applyApiCorsHeaders(req, res);

      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          ...BASE_SECURITY_HEADERS,
          'Cache-Control': 'no-store',
        });
        res.end();
        return;
      }

      // 1. Health Endpoint (public minimal liveness; detailed telemetry for authenticated admins only)
      if (pathname === '/api/health' && (req.method === 'GET' || req.method === 'HEAD')) {
        const dbHealth = await storage.pingHealth();
        const statusCode = dbHealth.connected ? 200 : 503;
        if (req.method === 'HEAD') {
          res.writeHead(statusCode, {
            ...BASE_SECURITY_HEADERS,
            'Content-Type': 'application/json; charset=utf-8',
          });
          res.end();
          return;
        }

        const adminAuth = authorizeAdmin(req);
        if (!adminAuth.ok) {
          sendJson(res, statusCode, {
            status: dbHealth.connected ? 'ok' : 'degraded',
            projectKey: config.projectKey,
          });
          return;
        }

        const payload = {
          status: dbHealth.connected ? 'ok' : 'degraded',
          projectKey: config.projectKey,
          project: config.projectName,
          prefix: config.projectPrefix,
          portalClientId: config.portalClientId,
          database: {
            engine: 'mysql',
            driver: 'mysql2',
            targetVersion: '9.7.4.1 LTS',
            serverVersion: dbHealth.serverVersion,
            charset: dbHealth.charset,
            connected: dbHealth.connected,
            host: dbHealth.host,
            port: dbHealth.port,
            database: dbHealth.database,
            poolLimit: dbHealth.poolLimit,
          },
          openWebhookCircuits: erp.getOpenCircuits(),
          totalSavedLeads: dbHealth.totalSavedLeads,
        };
        sendJson(res, statusCode, payload);
        return;
      }

      // 2. Lead Ingestion (POST /api/leads & POST /api/projects/:projectKey/leads)
      const projectLeadsMatch = pathname.match(/^\/api\/projects\/([^/]+)\/leads$/);
      if (
        (pathname === '/api/leads' || projectLeadsMatch) &&
        req.method === 'POST'
      ) {
        await handleLeadSubmission(req, res, projectLeadsMatch?.[1] || null);
        return;
      }

      // 3. Admin Lead Listing (GET /api/leads & GET /api/projects/:projectKey/leads)
      if (
        (pathname === '/api/leads' || projectLeadsMatch) &&
        req.method === 'GET'
      ) {
        const ip = getClientIp(req, trustedProxySet);
        if (isAuthLockedOut(ip)) {
          sendJson(res, 429, { success: false, error: 'Too many failed authentication attempts.' });
          return;
        }

        if (
          projectLeadsMatch &&
          projectLeadsMatch[1].toLowerCase() !== config.projectKey
        ) {
          sendJson(res, 403, { success: false, error: 'Forbidden for this projectKey.' });
          return;
        }

        const scopeAll = query.scope === 'all' && pathname === '/api/leads';
        const auth = authorizeAdmin(req, { requireMaster: scopeAll });
        if (!auth.ok) {
          recordAuthFailure(ip);
          sendJson(res, 401, { success: false, error: 'Unauthorized' });
          return;
        }

        const result = await storage.getLeads({
          limit: query.limit,
          offset: query.offset,
          scopeAll,
        });

        if (req.headers['if-none-match'] === result.etag) {
          res.writeHead(304, {
            ...BASE_SECURITY_HEADERS,
            ETag: result.etag,
            'Cache-Control': 'no-cache',
          });
          res.end();
          return;
        }

        sendJson(
          res,
          200,
          {
            success: true,
            projectKey: scopeAll ? 'all' : config.projectKey,
            total: result.total,
            limit: result.limit,
            offset: result.offset,
            leads: result.leads,
          },
          { ETag: result.etag, 'Cache-Control': 'no-cache' }
        );
        return;
      }

      // 4. Manual ERP Webhook Retry (POST /api/leads/:leadId/retry-erp)
      const retryMatch = pathname.match(/^\/api\/leads\/([^/]+)\/retry-erp$/);
      if (retryMatch && req.method === 'POST') {
        const ip = getClientIp(req, trustedProxySet);
        if (isAuthLockedOut(ip)) {
          sendJson(res, 429, { success: false, error: 'Too many failed authentication attempts.' });
          return;
        }
        const auth = authorizeAdmin(req);
        if (!auth.ok) {
          recordAuthFailure(ip);
          sendJson(res, 401, { success: false, error: 'Unauthorized' });
          return;
        }

        const lead = await storage.getLeadById(retryMatch[1], config.projectKey);
        if (!lead) {
          sendJson(res, 404, { success: false, error: 'Lead not found for this project.' });
          return;
        }

        const pushResult = await erp.pushLead(lead, { incrementRetry: true });
        sendJson(res, 200, {
          success: true,
          leadId: lead.leadId,
          projectKey: config.projectKey,
          erp: pushResult,
        });
        return;
      }

      // 5. Shared Projects Registry Summary (GET /api/projects)
      if (pathname === '/api/projects' && req.method === 'GET') {
        const ip = getClientIp(req, trustedProxySet);
        if (isAuthLockedOut(ip)) {
          sendJson(res, 429, { success: false, error: 'Too many failed authentication attempts.' });
          return;
        }
        const auth = authorizeAdmin(req);
        if (!auth.ok) {
          recordAuthFailure(ip);
          sendJson(res, 401, { success: false, error: 'Unauthorized' });
          return;
        }

        const projects = await storage.getProjectsSummary();
        sendJson(res, 200, { success: true, projects });
        return;
      }

      // 6. ERP Portal Pull Endpoints
      const projectPullMatch = pathname.match(/^\/api\/projects\/([^/]+)\/erp-pull$/);
      if (
        (pathname === '/api/v0/get-builder-leads' ||
          pathname === '/api/portal/leads' ||
          projectPullMatch) &&
        (req.method === 'GET' || req.method === 'POST')
      ) {
        await handlePortalPull(req, res, pathname, query, projectPullMatch?.[1] || null);
        return;
      }

      sendJson(res, 404, { success: false, error: 'API route not found' });
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        sendJson(res, 503, {
          success: false,
          error: 'Service temporarily unavailable. Please try again shortly.',
        });
        return;
      }
      sendJson(res, 500, { success: false, error: 'Internal server error' });
    }
  });

  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  server.requestTimeout = 15_000;

  async function start() {
    await new Promise((resolve) => {
      server.listen(config.port, config.host, resolve);
    });
    // Non-blocking initial MySQL warm-up; server stays alive even if MySQL is temporarily down
    storage.ensureReady().catch(() => {});
    erp.startSweeper();
    return server;
  }

  async function stop() {
    erp.stopSweeper();
    await new Promise((resolve) => server.close(resolve));
    await storage.close();
  }

  return { server, config, storage, erp, start, stop };
}

const isDirectEntry =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectEntry) {
  const app = createAppServer();
  app
    .start()
    .then(() => {
      console.log(
        `[${app.config.projectKey}] Server listening on http://${app.config.host}:${app.config.port}`
      );
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    try {
      await app.stop();
    } finally {
      process.exit(0);
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
