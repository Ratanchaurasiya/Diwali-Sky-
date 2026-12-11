import { appendFile, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const RATE_LIMIT_BUCKETS = new Map();
let lastPruneAt = Date.now();

export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return String(req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

export function maskMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length < 4) return '***';
  return `******${digits.slice(-4)}`;
}

export function maskEmail(value) {
  const str = String(value || '').trim();
  const atIndex = str.indexOf('@');
  if (atIndex <= 1) return '***';
  return `${str[0]}***${str.slice(atIndex)}`;
}

/**
 * Fixed-window per-key rate limiter with periodic stale bucket cleanup.
 */
export function checkRateLimit(key, maxRequests, windowMs) {
  const now = Date.now();
  if (now - lastPruneAt > windowMs) {
    for (const [bucketKey, bucket] of RATE_LIMIT_BUCKETS.entries()) {
      if (bucket.resetAt <= now) {
        RATE_LIMIT_BUCKETS.delete(bucketKey);
      }
    }
    lastPruneAt = now;
  }

  const current = RATE_LIMIT_BUCKETS.get(key);
  if (!current || current.resetAt <= now) {
    RATE_LIMIT_BUCKETS.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - current.count),
    retryAfterSeconds: 0,
  };
}

let dirEnsured = false;

async function writeLogLine(rootDir, level, event, details = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...details,
  };
  const line = JSON.stringify(entry);

  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }

  try {
    const dataDir =
      process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
        ? path.join(os.tmpdir(), 'diwali-skyz-data')
        : path.join(rootDir, 'data');
    if (!dirEnsured) {
      await mkdir(dataDir, { recursive: true });
      dirEnsured = true;
    }
    await appendFile(path.join(dataDir, 'server.log'), `${line}\n`, 'utf8');
  } catch {
    // Avoid throwing from logger if filesystem is read-only
  }
}

export function logInfo(rootDir, event, details = {}) {
  return writeLogLine(rootDir, 'info', event, details);
}

export function logWarn(rootDir, event, details = {}) {
  return writeLogLine(rootDir, 'warn', event, details);
}

export function logError(rootDir, event, details = {}) {
  return writeLogLine(rootDir, 'error', event, details);
}

export function logSecurityEvent(rootDir, event, req, details = {}) {
  return writeLogLine(rootDir, 'warn', event, {
    category: 'security',
    ip: req ? getClientIp(req) : undefined,
    method: req?.method,
    url: req?.url ? String(req.url).split('?')[0].slice(0, 200) : undefined,
    ...details,
  });
}
