// Production static & API server for DIWALI SKYZ (no external dependencies).
// Run `npm run build` first, then `node server.js` (PM2 does this via nimbus.yaml).
import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { appendFile, mkdir, readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';
import {
  handleBrochureAccessGet,
  handleBrochureEnquiriesList,
  handleBrochureEnquiryPost,
} from './server/brochureService.js';

const BASE_DIR = resolve(fileURLToPath(new URL('.', import.meta.url)));
const ROOT = join(BASE_DIR, 'dist');
const INDEX = join(ROOT, 'index.html');
const DATA_DIR = join(BASE_DIR, 'data');
const ENQUIRIES_FILE = join(DATA_DIR, 'site-visits.jsonl');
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

if (!existsSync(INDEX)) {
  console.error(`Build not found: ${INDEX}. Run "npm run build" before starting the server.`);
  process.exit(1);
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

function sendText(res, status, message) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function normalizeIndianMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

async function readJsonBody(req, limitBytes = 16384) {
  return new Promise((resolveBody, rejectBody) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        rejectBody(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolveBody(JSON.parse(text || '{}'));
      } catch {
        rejectBody(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', rejectBody);
  });
}

async function isDuplicateVisit(fingerprint) {
  try {
    if (!existsSync(ENQUIRIES_FILE)) return false;
    const content = await readFile(ENQUIRIES_FILE, 'utf8');
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const lines = content.trim().split('\n').filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      const record = JSON.parse(lines[i]);
      if (record.ts && record.ts < cutoff) break;
      if (record.fingerprint === fingerprint) return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function handleSiteVisitPost(req, res) {
  try {
    const body = await readJsonBody(req);
    const fullName = String(body.fullName || '').trim();
    const mobileNormalized = normalizeIndianMobile(body.mobile);
    const email = String(body.email || '').trim();
    const visitDate = String(body.visitDate || '').trim();
    const visitTime = String(body.visitTime || '').trim();
    const budget = String(body.budget || '').trim().slice(0, 80);
    const message = String(body.message || '').trim().slice(0, 1000);

    if (fullName.length < 2) {
      return sendJson(res, 400, { success: false, message: 'Please provide your full name.' });
    }
    if (!/^[6-9]\d{9}$/.test(mobileNormalized)) {
      return sendJson(res, 400, { success: false, message: 'Please provide a valid 10-digit Indian mobile number.' });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { success: false, message: 'Please provide a valid email address.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate) || !visitTime) {
      return sendJson(res, 400, { success: false, message: 'Please select a valid preferred visit date and time.' });
    }
    if (!budget) {
      return sendJson(res, 400, { success: false, message: 'Please select a preferred budget.' });
    }

    const fingerprint = `${mobileNormalized}|${visitDate}|${visitTime}`;
    if (await isDuplicateVisit(fingerprint)) {
      return sendJson(res, 409, {
        success: false,
        message:
          'A site visit request for this mobile number and slot was already submitted. Call 999 8 409 309 to update your visit.',
      });
    }

    await mkdir(DATA_DIR, { recursive: true });
    const referenceId = `DS-${Date.now().toString(36).toUpperCase()}`;
    const entry = {
      referenceId,
      project: 'DIWALI SKYZ',
      fullName,
      mobile: `+91${mobileNormalized}`,
      email,
      visitDate,
      visitTime,
      budget,
      message,
      fingerprint,
      ts: Date.now(),
      createdAt: new Date().toISOString(),
    };
    await appendFile(ENQUIRIES_FILE, `${JSON.stringify(entry)}\n`, 'utf8');

    return sendJson(res, 201, {
      success: true,
      referenceId,
      message: 'Site visit request submitted successfully.',
    });
  } catch (err) {
    return sendJson(res, 400, { success: false, message: err.message || 'Unable to process site visit request.' });
  }
}

const server = createServer(async (req, res) => {
  let parsedUrl;
  let pathname;
  try {
    parsedUrl = new URL(req.url, 'http://localhost');
    pathname = decodeURIComponent(parsedUrl.pathname);
  } catch {
    return sendText(res, 400, 'Bad Request');
  }

  if (pathname === '/api/site-visit' && req.method === 'POST') {
    return handleSiteVisitPost(req, res);
  }

  if (pathname === '/api/brochure-enquiry' && req.method === 'POST') {
    return handleBrochureEnquiryPost(req, res, BASE_DIR);
  }

  if (pathname === '/api/brochure/access' && (req.method === 'GET' || req.method === 'HEAD')) {
    return handleBrochureAccessGet(req, res, parsedUrl, BASE_DIR);
  }

  if (
    (pathname === '/api/brochure-enquiries' || pathname === '/api/admin/brochure-enquiries') &&
    req.method === 'GET'
  ) {
    return handleBrochureEnquiriesList(req, res, parsedUrl, BASE_DIR);
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { status: 'ok', project: 'DIWALI SKYZ' });
  }

  if (pathname.startsWith('/api/')) {
    return sendJson(res, 404, { success: false, message: 'API route not found.' });
  }

  if (
    pathname === '/brochure' ||
    pathname.startsWith('/brochure/') ||
    pathname === '/private' ||
    pathname.startsWith('/private/')
  ) {
    return sendJson(res, 403, {
      success: false,
      message: 'Direct access to brochure files is disabled. Please submit the brochure enquiry form.',
    });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, POST');
    return sendText(res, 405, 'Method Not Allowed');
  }

  let file = join(ROOT, pathname);
  const insideRoot = file === ROOT || file.startsWith(ROOT + sep);
  const hidden = pathname.split('/').some((part) => part.startsWith('.'));
  if (!insideRoot || hidden || pathname.includes('\0')) return sendText(res, 404, 'Not Found');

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
    file = INDEX;
  }

  const ext = extname(file).toLowerCase();
  const fileStat = await stat(file);
  const headers = {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Accept-Ranges': 'bytes',
    'Cache-Control':
      file === INDEX
        ? 'no-cache'
        : file.startsWith(join(ROOT, 'assets') + sep)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=604800',
  };

  // Support HTTP Range requests for smooth MP4 seeking
  const range = req.headers.range;
  if (range && req.method === 'GET' && ext === '.mp4') {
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
        const stream = createReadStream(file, { start, end });
        stream.on('error', () => res.destroy());
        return stream.pipe(res);
      }
    }
  }

  const gzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (COMPRESSIBLE.has(ext)) headers.Vary = 'Accept-Encoding';
  if (gzip) headers['Content-Encoding'] = 'gzip';
  else headers['Content-Length'] = fileStat.size;

  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();

  const stream = createReadStream(file);
  stream.on('error', () => res.destroy());
  if (gzip) stream.pipe(createGzip()).pipe(res);
  else stream.pipe(res);
});

server.on('error', (err) => {
  console.error(`Server failed to start: ${err.message}`);
  process.exit(1);
});

server.listen(PORT, HOST, () => console.log(`DIWALI SKYZ serving ${ROOT} on http://${HOST}:${PORT}`));
