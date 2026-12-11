import { appendFile, mkdir } from 'node:fs/promises';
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

const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;
const BURST_WINDOW_MS = 60 * 1000;

export function getSiteVisitPaths(rootDir = process.cwd()) {
  const dataDir = getWritableDataDir(rootDir);
  return {
    dataDir,
    enquiriesFile: path.join(dataDir, 'site-visits.jsonl'),
  };
}

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export async function handleSiteVisitPost(req, res, rootDir = process.cwd()) {
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`site-visit-post:${clientIp}`, 15, BURST_WINDOW_MS);
  if (!rate.allowed) {
    logSecurityEvent(rootDir, 'SITE_VISIT_RATE_LIMITED', req, {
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
    const body = await readJsonRequestBody(req, 16 * 1024);
    const fullName = String(body.fullName || '').trim().slice(0, 120);
    const mobileNormalized = normalizeIndianMobile(body.mobile);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
    const visitDate = String(body.visitDate || '').trim();
    const unitPreference = String(body.unitPreference || body.visitTime || '').trim().slice(0, 60);
    const budget = String(body.budget || '').trim().slice(0, 80);
    const message = String(body.message || '').trim().slice(0, 1000);

    if (fullName.length < 2) {
      return sendJsonResponse(res, 400, {
        success: false,
        message: 'Please provide your full name.',
      });
    }
    if (!/^[6-9]\d{9}$/.test(mobileNormalized)) {
      return sendJsonResponse(res, 400, {
        success: false,
        message: 'Please provide a valid 10-digit Indian mobile number.',
      });
    }
    if (email && !EMAIL_REGEX.test(email)) {
      return sendJsonResponse(res, 400, {
        success: false,
        message: 'Please provide a valid email address.',
      });
    }
    if (!isValidIsoDate(visitDate)) {
      return sendJsonResponse(res, 400, {
        success: false,
        message: 'Please select a valid preferred visit date.',
      });
    }
    if (!unitPreference) {
      return sendJsonResponse(res, 400, {
        success: false,
        message: 'Please select your unit preference.',
      });
    }
    if (!budget) {
      return sendJsonResponse(res, 400, {
        success: false,
        message: 'Please select a preferred budget.',
      });
    }

    const { dataDir, enquiriesFile } = getSiteVisitPaths(rootDir);
    const fingerprint = `${mobileNormalized}|${visitDate}|${unitPreference}`;
    const existing = await readJsonlRecords(enquiriesFile);
    const now = Date.now();
    const cutoff = now - DUPLICATE_WINDOW_MS;

    const duplicate = existing.some(
      (record) => record.ts && record.ts > cutoff && record.fingerprint === fingerprint
    );
    if (duplicate) {
      logInfo(rootDir, 'SITE_VISIT_DUPLICATE', {
        ip: clientIp,
        mobile: maskMobile(mobileNormalized),
        visitDate,
      });
      return sendJsonResponse(res, 409, {
        success: false,
        message:
          'A site visit request for this mobile number, date, and unit preference was already submitted. Call 999 8 409 309 to update your visit.',
      });
    }

    await mkdir(dataDir, { recursive: true });
    const referenceId = `DS-${now.toString(36).toUpperCase()}`;
    const entry = {
      referenceId,
      project: 'DIWALI SKYZ',
      fullName,
      mobile: `+91${mobileNormalized}`,
      email,
      visitDate,
      unitPreference,
      budget,
      message,
      fingerprint,
      ts: now,
      createdAt: new Date(now).toISOString(),
    };
    await appendFile(enquiriesFile, `${JSON.stringify(entry)}\n`, 'utf8');

    logInfo(rootDir, 'SITE_VISIT_CREATED', {
      ip: clientIp,
      referenceId,
      mobile: maskMobile(mobileNormalized),
      email: email ? maskEmail(email) : undefined,
      visitDate,
    });

    return sendJsonResponse(res, 201, {
      success: true,
      referenceId,
      message: 'Site visit request submitted successfully.',
    });
  } catch (err) {
    const statusCode = err?.statusCode || 400;
    logError(rootDir, 'SITE_VISIT_ERROR', {
      ip: clientIp,
      statusCode,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    return sendJsonResponse(
      res,
      statusCode,
      {
        success: false,
        message: err instanceof Error ? err.message : 'Unable to process site visit request.',
      },
      statusCode === 413 ? { Connection: 'close' } : {}
    );
  }
}

export async function handleSiteVisitsList(req, res, url, rootDir = process.cwd()) {
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`admin-site-visits:${clientIp}`, 30, BURST_WINDOW_MS);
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
      message: 'Admin site-visits endpoint is disabled until ADMIN_API_KEY is configured on the server.',
    });
  }

  const providedKey = extractAdminKey(req);
  if (!constantTimeEqualSecret(providedKey, configuredAdminKey)) {
    logSecurityEvent(rootDir, 'ADMIN_AUTH_FAILED', req);
    return sendJsonResponse(res, 401, {
      success: false,
      message: 'Unauthorized access to site visits. Provide a valid x-admin-key header.',
    });
  }

  const { enquiriesFile } = getSiteVisitPaths(rootDir);
  const rawRecords = await readJsonlRecords(enquiriesFile);
  const siteVisits = rawRecords
    .map(({ fingerprint: _fingerprint, ...rest }) => rest)
    .sort((a, b) => (b.ts || 0) - (a.ts || 0));

  logInfo(rootDir, 'ADMIN_SITE_VISITS_ACCESSED', {
    ip: clientIp,
    total: siteVisits.length,
    format: url.searchParams.get('format') === 'csv' ? 'csv' : 'json',
  });

  if (url.searchParams.get('format') === 'csv') {
    const headers = [
      'referenceId',
      'project',
      'fullName',
      'mobile',
      'email',
      'visitDate',
      'unitPreference',
      'budget',
      'message',
      'createdAt',
    ];
    const csvRows = [
      headers.join(','),
      ...siteVisits.map((row) =>
        headers
          .map((key) =>
            escapeCsvCell(key === 'unitPreference' ? row.unitPreference || row.visitTime : row[key])
          )
          .join(',')
      ),
    ];
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="diwali-skyz-site-visits.csv"',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    });
    res.end(csvRows.join('\n'));
    return;
  }

  return sendJsonResponse(res, 200, {
    success: true,
    project: 'DIWALI SKYZ',
    total: siteVisits.length,
    siteVisits,
  });
}
