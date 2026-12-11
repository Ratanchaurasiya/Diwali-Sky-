import crypto from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { appendFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import {
  EMAIL_REGEX,
  constantTimeEqualSecret,
  escapeCsvCell,
  extractAdminKey,
  getWritableDataDir,
  normalizeIndianMobile,
  readJsonRequestBody,
  readJsonlRecords,
  sendJsonResponse,
} from './httpUtils.js';
import {
  checkRateLimit,
  getClientIp,
  logError,
  logInfo,
  logSecurityEvent,
  maskEmail,
  maskMobile,
} from './logger.js';

export const PROJECT_NAME = 'DIWALI SKYZ';
export const DEFAULT_BROCHURE_NAME = 'DIWALI SKYZ Official Brochure (3 BHK · 260 Sq. Yd.)';
export const BROCHURE_DOWNLOAD_FILENAME = 'DIWALI-SKYZ-Official-Brochure.pdf';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;
const BURST_WINDOW_MS = 60 * 1000;

let inMemoryFallbackSecret = null;

export { sendJsonResponse, normalizeIndianMobile };

export function getBrochurePaths(rootDir = process.cwd()) {
  const dataDir = getWritableDataDir(rootDir);
  return {
    dataDir,
    enquiriesFile: path.join(dataDir, 'brochure-enquiries.jsonl'),
    secretFile: path.join(dataDir, '.brochure-secret'),
    privatePdfPath: path.join(rootDir, 'private', 'diwali-skyz-brochure.pdf'),
  };
}

function getOrCreateSigningSecret(rootDir) {
  if (process.env.BROCHURE_TOKEN_SECRET && process.env.BROCHURE_TOKEN_SECRET.length >= 32) {
    return process.env.BROCHURE_TOKEN_SECRET;
  }

  const { dataDir, secretFile } = getBrochurePaths(rootDir);
  try {
    if (existsSync(secretFile)) {
      const existing = readFileSync(secretFile, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    mkdirSync(dataDir, { recursive: true });
    const generated = crypto.randomBytes(32).toString('hex');
    writeFileSync(secretFile, generated, { encoding: 'utf8', mode: 0o600 });
    return generated;
  } catch {
    if (!inMemoryFallbackSecret) {
      inMemoryFallbackSecret = crypto.randomBytes(32).toString('hex');
    }
    return inMemoryFallbackSecret;
  }
}

export function createBrochureAccessToken(referenceId, rootDir = process.cwd()) {
  const secret = getOrCreateSigningSecret(rootDir);
  const now = Date.now();
  const payload = {
    ref: referenceId,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

export async function verifyBrochureAccessToken(token, rootDir = process.cwd()) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, reason: 'Missing brochure access token.' };
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Malformed brochure access token.' };
  }

  const [encodedPayload, signature] = parts;
  const secret = getOrCreateSigningSecret(rootDir);
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: 'Invalid brochure access token.' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'Corrupt brochure access token.' };
  }

  if (!payload?.ref || !payload?.exp || Date.now() > payload.exp) {
    return { valid: false, reason: 'Brochure access link has expired. Please submit the form again.' };
  }

  const { enquiriesFile } = getBrochurePaths(rootDir);
  const records = await readJsonlRecords(enquiriesFile);
  const matched = records.find((item) => item.referenceId === payload.ref);
  if (!matched) {
    if (process.env.VERCEL && records.length === 0 && /^DS-BR-[A-Z0-9]+$/.test(payload.ref)) {
      return { valid: true, enquiry: { referenceId: payload.ref }, payload };
    }
    return { valid: false, reason: 'Unauthorized brochure access token.' };
  }

  return { valid: true, enquiry: matched, payload };
}

export async function handleBrochureEnquiryPost(req, res, rootDir = process.cwd()) {
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`brochure-post:${clientIp}`, 15, BURST_WINDOW_MS);
  if (!rate.allowed) {
    logSecurityEvent(rootDir, 'BROCHURE_ENQUIRY_RATE_LIMITED', req, {
      retryAfterSeconds: rate.retryAfterSeconds,
    });
    return sendJsonResponse(
      res,
      429,
      {
        success: false,
        message: 'Too many requests. Please wait a minute before submitting again.',
      },
      { 'Retry-After': String(rate.retryAfterSeconds) }
    );
  }

  try {
    const body = await readJsonRequestBody(req, 32 * 1024);
    const fullName = String(body.fullName || '').trim().slice(0, 120);
    const mobileNormalized = normalizeIndianMobile(body.mobile);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
    const interestedIn = String(body.interestedIn || '').trim().slice(0, 120);
    const budget = String(body.budget || '').trim().slice(0, 80);
    const message = String(body.message || '').trim().slice(0, 1000);
    const projectName = String(body.projectName || PROJECT_NAME).trim().slice(0, 120) || PROJECT_NAME;
    const brochureName =
      String(body.brochureName || DEFAULT_BROCHURE_NAME).trim().slice(0, 180) || DEFAULT_BROCHURE_NAME;

    if (fullName.length < 2) {
      return sendJsonResponse(res, 400, {
        success: false,
        field: 'fullName',
        message: 'Please enter your full name (at least 2 characters).',
      });
    }
    if (!/^[6-9]\d{9}$/.test(mobileNormalized)) {
      return sendJsonResponse(res, 400, {
        success: false,
        field: 'mobile',
        message: 'Please enter a valid 10-digit Indian mobile number.',
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return sendJsonResponse(res, 400, {
        success: false,
        field: 'email',
        message: 'Please enter a valid email address.',
      });
    }
    if (interestedIn.length < 3) {
      return sendJsonResponse(res, 400, {
        success: false,
        field: 'interestedIn',
        message: 'Please select what you are interested in.',
      });
    }
    if (!budget) {
      return sendJsonResponse(res, 400, {
        success: false,
        field: 'budget',
        message: 'Please select your preferred budget.',
      });
    }

    const { dataDir, enquiriesFile } = getBrochurePaths(rootDir);
    const existing = await readJsonlRecords(enquiriesFile);
    const now = Date.now();
    const fingerprint = `${mobileNormalized}|${email}|${projectName.toLowerCase()}`;

    const burstMatch = existing.find(
      (item) => item.mobileNormalized === mobileNormalized && item.ts && now - item.ts < BURST_WINDOW_MS
    );
    if (burstMatch) {
      logSecurityEvent(rootDir, 'BROCHURE_ENQUIRY_BURST_BLOCKED', req, {
        mobile: maskMobile(mobileNormalized),
      });
      return sendJsonResponse(res, 429, {
        success: false,
        message: 'Please wait a moment before submitting another brochure enquiry.',
      });
    }

    const duplicateMatch = existing.find(
      (item) => item.fingerprint === fingerprint && item.ts && now - item.ts < DUPLICATE_WINDOW_MS
    );
    if (duplicateMatch) {
      logInfo(rootDir, 'BROCHURE_ENQUIRY_DUPLICATE', {
        ip: clientIp,
        mobile: maskMobile(mobileNormalized),
      });
      return sendJsonResponse(res, 409, {
        success: false,
        message:
          'An enquiry for this mobile number and email was already submitted. Call 999 8 409 309 or enter updated contact details.',
      });
    }

    await mkdir(dataDir, { recursive: true });
    const referenceId = `DS-BR-${now.toString(36).toUpperCase()}`;
    const submittedAt = new Date(now).toISOString();
    const entry = {
      referenceId,
      projectName,
      brochureName,
      fullName,
      mobile: `+91${mobileNormalized}`,
      mobileNormalized,
      email,
      interestedIn,
      budget,
      message,
      fingerprint,
      ts: now,
      submittedAt,
    };

    await appendFile(enquiriesFile, `${JSON.stringify(entry)}\n`, 'utf8');

    const { token, expiresAt } = createBrochureAccessToken(referenceId, rootDir);
    const encodedToken = encodeURIComponent(token);

    logInfo(rootDir, 'BROCHURE_ENQUIRY_CREATED', {
      ip: clientIp,
      referenceId,
      mobile: maskMobile(mobileNormalized),
      email: maskEmail(email),
    });

    return sendJsonResponse(res, 201, {
      success: true,
      referenceId,
      projectName,
      brochureName,
      submittedAt,
      expiresAt,
      accessToken: token,
      viewUrl: `/api/brochure/access?token=${encodedToken}&mode=inline`,
      downloadUrl: `/api/brochure/access?token=${encodedToken}&mode=download`,
      message: 'Thank you! Your brochure access has been unlocked.',
    });
  } catch (err) {
    const statusCode = err?.statusCode || 400;
    logError(rootDir, 'BROCHURE_ENQUIRY_ERROR', {
      ip: clientIp,
      statusCode,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    return sendJsonResponse(
      res,
      statusCode,
      {
        success: false,
        message: err instanceof Error ? err.message : 'Unable to process your brochure enquiry.',
      },
      statusCode === 413 ? { Connection: 'close' } : {}
    );
  }
}

export async function handleBrochureAccessGet(req, res, url, rootDir = process.cwd()) {
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`brochure-access:${clientIp}`, 60, BURST_WINDOW_MS);
  if (!rate.allowed) {
    logSecurityEvent(rootDir, 'BROCHURE_ACCESS_RATE_LIMITED', req, {
      retryAfterSeconds: rate.retryAfterSeconds,
    });
    return sendJsonResponse(
      res,
      429,
      { success: false, message: 'Too many download requests. Please try again shortly.' },
      { 'Retry-After': String(rate.retryAfterSeconds) }
    );
  }

  const token = url.searchParams.get('token') || '';
  const mode = url.searchParams.get('mode') === 'download' ? 'download' : 'inline';

  const verification = await verifyBrochureAccessToken(token, rootDir);
  if (!verification.valid) {
    logSecurityEvent(rootDir, 'BROCHURE_TOKEN_INVALID', req, { reason: verification.reason });
    return sendJsonResponse(res, 403, {
      success: false,
      message: verification.reason,
    });
  }

  const { privatePdfPath } = getBrochurePaths(rootDir);
  let fileStat;
  try {
    fileStat = await stat(privatePdfPath);
    if (!fileStat.isFile()) {
      logError(rootDir, 'BROCHURE_FILE_MISSING', { privatePdfPath });
      return sendJsonResponse(res, 404, { success: false, message: 'Protected brochure file not found.' });
    }
  } catch {
    logError(rootDir, 'BROCHURE_FILE_MISSING', { privatePdfPath });
    return sendJsonResponse(res, 404, { success: false, message: 'Protected brochure file not found.' });
  }

  const dispositionType = mode === 'download' ? 'attachment' : 'inline';
  const baseHeaders = {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `${dispositionType}; filename="${BROCHURE_DOWNLOAD_FILENAME}"`,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow',
  };

  logInfo(rootDir, 'BROCHURE_ACCESS_GRANTED', {
    ip: clientIp,
    referenceId: verification.enquiry?.referenceId,
    mode,
  });

  const streamFile = (options) => {
    const stream = createReadStream(privatePdfPath, options);
    stream.on('error', (err) => {
      logError(rootDir, 'BROCHURE_STREAM_ERROR', { error: err.message });
      res.destroy();
    });
    res.on('close', () => {
      if (!stream.destroyed) stream.destroy();
    });
    stream.pipe(res);
  };

  const rangeHeader = req.headers.range;
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (!match) {
      res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${fileStat.size}` });
      res.end();
      return;
    }

    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Math.min(Number(match[2]), fileStat.size - 1) : fileStat.size - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= fileStat.size) {
      res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${fileStat.size}` });
      res.end();
      return;
    }

    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${fileStat.size}`,
      'Content-Length': end - start + 1,
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    streamFile({ start, end });
    return;
  }

  res.writeHead(200, {
    ...baseHeaders,
    'Content-Length': fileStat.size,
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  streamFile();
}

export async function handleBrochureEnquiriesList(req, res, url, rootDir = process.cwd()) {
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`admin-brochure:${clientIp}`, 30, BURST_WINDOW_MS);
  if (!rate.allowed) {
    logSecurityEvent(rootDir, 'ADMIN_RATE_LIMITED', req, {
      retryAfterSeconds: rate.retryAfterSeconds,
    });
    return sendJsonResponse(
      res,
      429,
      { success: false, message: 'Too many requests.' },
      { 'Retry-After': String(rate.retryAfterSeconds) }
    );
  }

  const configuredAdminKey = process.env.ADMIN_API_KEY || '';
  if (!configuredAdminKey) {
    logSecurityEvent(rootDir, 'ADMIN_ENDPOINT_DISABLED_NO_KEY', req);
    return sendJsonResponse(res, 503, {
      success: false,
      message: 'Admin enquiries endpoint is disabled until ADMIN_API_KEY is configured on the server.',
    });
  }

  const providedKey = extractAdminKey(req);
  if (!constantTimeEqualSecret(providedKey, configuredAdminKey)) {
    logSecurityEvent(rootDir, 'ADMIN_AUTH_FAILED', req);
    return sendJsonResponse(res, 401, {
      success: false,
      message: 'Unauthorized access to brochure enquiries. Provide a valid x-admin-key header.',
    });
  }

  const { enquiriesFile } = getBrochurePaths(rootDir);
  const rawRecords = await readJsonlRecords(enquiriesFile);
  const enquiries = rawRecords
    .map(({ fingerprint: _fingerprint, mobileNormalized: _mobileNormalized, ...rest }) => rest)
    .sort((a, b) => (b.ts || 0) - (a.ts || 0));

  logInfo(rootDir, 'ADMIN_BROCHURE_ENQUIRIES_ACCESSED', {
    ip: clientIp,
    total: enquiries.length,
    format: url.searchParams.get('format') === 'csv' ? 'csv' : 'json',
  });

  if (url.searchParams.get('format') === 'csv') {
    const headers = [
      'referenceId',
      'projectName',
      'brochureName',
      'fullName',
      'mobile',
      'email',
      'interestedIn',
      'budget',
      'message',
      'submittedAt',
    ];
    const csvRows = [
      headers.join(','),
      ...enquiries.map((row) => headers.map((key) => escapeCsvCell(row[key])).join(',')),
    ];
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="diwali-skyz-brochure-enquiries.csv"',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    });
    res.end(csvRows.join('\n'));
    return;
  }

  return sendJsonResponse(res, 200, {
    success: true,
    project: PROJECT_NAME,
    total: enquiries.length,
    enquiries,
  });
}
