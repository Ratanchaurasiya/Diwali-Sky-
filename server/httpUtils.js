import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export function getWritableDataDir(rootDir = process.cwd()) {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), 'diwali-skyz-data');
  }
  return path.join(rootDir, 'data');
}

export class PayloadTooLargeError extends Error {
  constructor(message = 'Request payload too large.') {
    super(message);
    this.name = 'PayloadTooLargeError';
    this.statusCode = 413;
  }
}

export class InvalidJsonError extends Error {
  constructor(message = 'Invalid JSON payload.') {
    super(message);
    this.name = 'InvalidJsonError';
    this.statusCode = 400;
  }
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

export function readJsonRequestBody(req, maxBytes = 16 * 1024) {
  if (req.body !== undefined) {
    try {
      if (typeof req.body === 'string') {
        if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
          return Promise.reject(new PayloadTooLargeError());
        }
        const parsed = req.body.trim() ? JSON.parse(req.body) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return Promise.reject(new InvalidJsonError('JSON body must be an object.'));
        }
        return Promise.resolve(parsed);
      }
      if (Buffer.isBuffer(req.body)) {
        if (req.body.length > maxBytes) {
          return Promise.reject(new PayloadTooLargeError());
        }
        const raw = req.body.toString('utf8').trim();
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return Promise.reject(new InvalidJsonError('JSON body must be an object.'));
        }
        return Promise.resolve(parsed);
      }
      if (typeof req.body === 'object' && req.body !== null && !Array.isArray(req.body)) {
        const serializedBytes = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
        if (serializedBytes > maxBytes) {
          return Promise.reject(new PayloadTooLargeError());
        }
        return Promise.resolve(req.body);
      }
      return Promise.reject(new InvalidJsonError('JSON body must be an object.'));
    } catch {
      return Promise.reject(new InvalidJsonError());
    }
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        fail(new PayloadTooLargeError());
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          fail(new InvalidJsonError('JSON body must be an object.'));
          return;
        }
        settled = true;
        resolve(parsed);
      } catch {
        fail(new InvalidJsonError());
      }
    });

    req.on('error', (err) => fail(err));
  });
}

export async function readJsonlRecords(filePath) {
  try {
    const content = await readFile(filePath, 'utf8');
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

export function constantTimeEqualSecret(provided, expected) {
  if (!provided || !expected) return false;
  const providedDigest = crypto.createHash('sha256').update(String(provided), 'utf8').digest();
  const expectedDigest = crypto.createHash('sha256').update(String(expected), 'utf8').digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

export function extractAdminKey(req) {
  const headerKey = req.headers?.['x-admin-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  const authHeader = req.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

/**
 * Escapes CSV cell and neutralizes spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export function escapeCsvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
