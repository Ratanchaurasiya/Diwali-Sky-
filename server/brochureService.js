import crypto from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { appendFile, mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

export const PROJECT_NAME = 'DIWALI SKYZ';
export const DEFAULT_BROCHURE_NAME = 'DIWALI SKYZ Official Brochure (3 BHK · 260 Sq. Yd.)';
export const BROCHURE_DOWNLOAD_FILENAME = 'DIWALI-SKYZ-Official-Brochure.pdf';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;
const BURST_WINDOW_MS = 60 * 1000;

export function getBrochurePaths(rootDir = process.cwd()) {
  const dataDir = path.join(rootDir, 'data');
  return {
    dataDir,
    enquiriesFile: path.join(dataDir, 'brochure-enquiries.jsonl'),
    secretFile: path.join(dataDir, '.brochure-secret'),
    privatePdfPath: path.join(rootDir, 'private', 'diwali-skyz-brochure.pdf'),
  };
}

function getOrCreateSigningSecret(rootDir) {
  if (process.env.BROCHURE_TOKEN_SECRET) {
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
    return crypto.createHash('sha256').update(`${rootDir}|diwali-skyz-brochure-secret`).digest('hex');
  }
}

export function normalizeIndianMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function sendJsonResponse(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

export function readJsonRequestBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', reject);
  });
}

async function readAllBrochureEnquiries(enquiriesFile) {
  try {
    const content = await readFile(enquiriesFile, 'utf8');
    return content
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch {
    return [];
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
  const records = await readAllBrochureEnquiries(enquiriesFile);
  const matched = records.find((item) => item.referenceId === payload.ref);
  if (!matched) {
    return { valid: false, reason: 'Unauthorized brochure access token.' };
  }

  return { valid: true, enquiry: matched, payload };
}

export async function handleBrochureEnquiryPost(req, res, rootDir = process.cwd()) {
  try {
    const body = await readJsonRequestBody(req);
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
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
    const existing = await readAllBrochureEnquiries(enquiriesFile);
    const now = Date.now();
    const fingerprint = `${mobileNormalized}|${email}|${projectName.toLowerCase()}`;

    const burstMatch = existing.find(
      (item) => item.mobileNormalized === mobileNormalized && item.ts && now - item.ts < BURST_WINDOW_MS
    );
    if (burstMatch) {
      return sendJsonResponse(res, 429, {
        success: false,
        message: 'Please wait a moment before submitting another brochure enquiry.',
      });
    }

    const duplicateMatch = existing.find(
      (item) => item.fingerprint === fingerprint && item.ts && now - item.ts < DUPLICATE_WINDOW_MS
    );
    if (duplicateMatch) {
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
    return sendJsonResponse(res, 400, {
      success: false,
      message: err instanceof Error ? err.message : 'Unable to process your brochure enquiry.',
    });
  }
}

export async function handleBrochureAccessGet(req, res, url, rootDir = process.cwd()) {
  const token = url.searchParams.get('token') || '';
  const mode = url.searchParams.get('mode') === 'download' ? 'download' : 'inline';

  const verification = await verifyBrochureAccessToken(token, rootDir);
  if (!verification.valid) {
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
      return sendJsonResponse(res, 404, { success: false, message: 'Protected brochure file not found.' });
    }
  } catch {
    return sendJsonResponse(res, 404, { success: false, message: 'Protected brochure file not found.' });
  }

  const dispositionType = mode === 'download' ? 'attachment' : 'inline';
  const baseHeaders = {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `${dispositionType}; filename="${BROCHURE_DOWNLOAD_FILENAME}"`,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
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
    createReadStream(privatePdfPath, { start, end }).pipe(res);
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
  createReadStream(privatePdfPath).pipe(res);
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function handleBrochureEnquiriesList(req, res, url, rootDir = process.cwd()) {
  const configuredAdminKey = process.env.ADMIN_API_KEY || '';
  if (configuredAdminKey) {
    const providedKey = req.headers['x-admin-key'] || url.searchParams.get('key') || '';
    if (providedKey !== configuredAdminKey) {
      return sendJsonResponse(res, 401, {
        success: false,
        message: 'Unauthorized access to brochure enquiries.',
      });
    }
  }

  const { enquiriesFile } = getBrochurePaths(rootDir);
  const rawRecords = await readAllBrochureEnquiries(enquiriesFile);
  const enquiries = rawRecords
    .map(({ fingerprint: _fingerprint, mobileNormalized: _mobileNormalized, ...rest }) => rest)
    .sort((a, b) => (b.ts || 0) - (a.ts || 0));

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
