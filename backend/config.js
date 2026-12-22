import fs from 'node:fs';
import path from 'node:path';

let envLoaded = false;

/**
 * Loads key=value pairs from .env without overriding already-set process.env variables.
 */
export function loadEnvFile(rootDir = process.cwd()) {
  if (envLoaded) return;
  envLoaded = true;

  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return;

  const raw = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;

    const key = line.slice(0, eqIdx).trim();
    if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) continue;

    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

function toPositiveInt(raw, fallback, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) {
  const parsed = Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

const PLACEHOLDER_SECRET_REGEX = /^(change[-_]?me|replace[-_]?me|your[-_]?secret|example|test[-_]?placeholder)/i;

export function isPlaceholderSecret(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  return PLACEHOLDER_SECRET_REGEX.test(trimmed);
}

function sanitizeSecretToken(raw, name, { strict = true } = {}) {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (isPlaceholderSecret(value)) {
    console.warn(`[security] Ignoring placeholder secret configured in ${name}.`);
    return '';
  }
  if (strict && value.length < 16) {
    console.warn(`[security] Ignoring weak secret (<16 chars) configured in ${name}.`);
    return '';
  }
  return value;
}

const LOOPBACK_URL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

function sanitizeErpApiUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return trimmed;
    }
    if (parsed.protocol === 'http:' && LOOPBACK_URL_HOSTS.has(parsed.hostname.toLowerCase())) {
      return trimmed;
    }
    console.warn(
      `[security] Ignoring insecure ERP_API_URL protocol/host "${parsed.protocol}//${parsed.hostname}". Use https:// in production.`
    );
    return '';
  } catch {
    console.warn('[security] Ignoring malformed ERP_API_URL.');
    return '';
  }
}

export function getAppConfig(env = process.env) {
  const projectKey = String(
    env.PROJECT_KEY || env.NEXT_PUBLIC_PROJECT_KEY || 'diwali-skyz'
  )
    .trim()
    .toLowerCase();

  const projectPrefix = String(env.PROJECT_PREFIX || 'DS')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8) || 'DS';

  return {
    webAppNumber: String(env.WEB_APP_NUMBER || '2').trim(),
    projectKey,
    projectName: String(env.PROJECT_NAME || 'DIWALI SKYZ').trim(),
    projectPrefix,
    projectCity: String(env.PROJECT_CITY || 'Ahmedabad').trim(),
    projectLocation: String(
      env.PROJECT_LOCATION ||
        'Beside Tragad Underpass, Off. S.P. Ring Road, Nr. Ratna Paradise, Vaishnodevi Circle, Ahmedabad'
    ).trim(),
    defaultConfiguration: String(
      env.DEFAULT_CONFIGURATION || '3 BHK King Size (260 Sq. Yd.)'
    ).trim(),
    portalClientId: String(env.PORTAL_CLIENT_ID || '88126002').trim(),
    liveSiteUrl: String(
      env.LIVE_SITE_URL || 'https://diwaliskyz.com'
    )
      .trim()
      .replace(/\/+$/, ''),
    host: String(env.HOST || '127.0.0.1').trim(),
    port: toPositiveInt(env.PORT, 3001, { min: 0, max: 65535 }),
    staticDir: String(env.STATIC_DIR || 'out').trim(),
    strictLocalAuth: String(env.STRICT_LOCAL_AUTH ?? 'true').toLowerCase() !== 'false',
    trustedProxyIps: String(env.TRUSTED_PROXY_IPS || '127.0.0.1,::1,::ffff:127.0.0.1')
      .split(',')
      .map((ip) => ip.trim())
      .filter(Boolean),
    allowQueryTokenAuth: String(env.ALLOW_QUERY_TOKEN_AUTH || 'false').toLowerCase() === 'true',
    portalPullAutoDelete: String(env.PORTAL_PULL_AUTO_DELETE ?? 'true').toLowerCase() !== 'false',
    turnstileSecretKey: sanitizeSecretToken(env.TURNSTILE_SECRET_KEY, 'TURNSTILE_SECRET_KEY', {
      strict: false,
    }),
    corsAllowedOrigins: String(env.CORS_ALLOWED_ORIGINS || '')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    adminApiToken: sanitizeSecretToken(env.ADMIN_API_TOKEN, 'ADMIN_API_TOKEN', {
      strict: String(env.STRICT_LOCAL_AUTH ?? 'true').toLowerCase() !== 'false',
    }),
    masterApiToken: sanitizeSecretToken(env.MASTER_API_TOKEN, 'MASTER_API_TOKEN', {
      strict: String(env.STRICT_LOCAL_AUTH ?? 'true').toLowerCase() !== 'false',
    }),
    portalApiToken: sanitizeSecretToken(env.PORTAL_API_TOKEN, 'PORTAL_API_TOKEN', {
      strict: String(env.STRICT_LOCAL_AUTH ?? 'true').toLowerCase() !== 'false',
    }),
    portalResponseFormat: String(env.PORTAL_RESPONSE_FORMAT || 'object').trim().toLowerCase(),
    housingSecretKey: sanitizeSecretToken(env.HOUSING_SECRET_KEY, 'HOUSING_SECRET_KEY', {
      strict: String(env.STRICT_LOCAL_AUTH ?? 'true').toLowerCase() !== 'false',
    }),
    hmacMaxAgeSeconds: toPositiveInt(env.HMAC_MAX_AGE_SECONDS, 300, { min: 30, max: 3600 }),
    erpApiUrl: sanitizeErpApiUrl(env.ERP_API_URL),
    erpProvider: String(env.ERP_PROVIDER || 'custom').trim().toLowerCase(),
    erpAuthType: String(env.ERP_AUTH_TYPE || 'bearer').trim().toLowerCase(),
    erpApiKey: sanitizeSecretToken(env.ERP_API_KEY, 'ERP_API_KEY', { strict: false }),
    erpApiKeyHeader: String(env.ERP_API_KEY_HEADER || 'X-API-Key').trim(),
    erpTimeoutMs: toPositiveInt(env.ERP_TIMEOUT_MS, 8000, { min: 500, max: 60000 }),
    erpPushRetries: toPositiveInt(env.ERP_PUSH_RETRIES, 2, { min: 0, max: 3 }),
    erpPushAsync: String(env.ERP_PUSH_ASYNC || 'false').toLowerCase() === 'true',
    erpCircuitThreshold: toPositiveInt(env.ERP_CIRCUIT_THRESHOLD, 5, { min: 1, max: 50 }),
    erpCircuitCooldownMs: toPositiveInt(env.ERP_CIRCUIT_COOLDOWN_MS, 60000, {
      min: 1000,
      max: 600000,
    }),
    erpSweeperIntervalMs: toPositiveInt(env.ERP_SWEEPER_INTERVAL_MS, 60000, {
      min: 5000,
      max: 3600000,
    }),
    erpSweeperMaxRetries: toPositiveInt(env.ERP_SWEEPER_MAX_RETRIES, 8, { min: 1, max: 50 }),
    leadDedupeWindowMs: toPositiveInt(env.LEAD_DEDUPE_WINDOW_MS, 60000, {
      min: 0,
      max: 86400000,
    }),
    mysql: {
      url: String(env.MYSQL_URL || env.DATABASE_URL || '').trim(),
      host: String(env.MYSQL_HOST || '127.0.0.1').trim(),
      port: toPositiveInt(env.MYSQL_PORT, 3306, { min: 1, max: 65535 }),
      user: String(env.MYSQL_USER || 'root').trim(),
      password: (() => {
        const pw = String(env.MYSQL_PASSWORD ?? '');
        if (isPlaceholderSecret(pw)) {
          console.warn('[security] Placeholder MYSQL_PASSWORD detected. Replace with a strong random password.');
        }
        return pw;
      })(),
      database: String(env.MYSQL_DATABASE || 'real_estate_leads').trim(),
      poolLimit: toPositiveInt(env.MYSQL_POOL_LIMIT, 10, { min: 1, max: 100 }),
      ssl: String(env.MYSQL_SSL || 'false').toLowerCase() === 'true',
      sslRejectUnauthorized:
        String(env.MYSQL_SSL_REJECT_UNAUTHORIZED || 'true').toLowerCase() !== 'false',
      sslCaPath: String(env.MYSQL_SSL_CA || '').trim(),
      serverPublicKeyPath: String(env.MYSQL_SERVER_PUBLIC_KEY_PATH || '').trim(),
      allowPublicKeyRetrieval:
        String(env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL || '').toLowerCase() === 'true',
      autoMigrateSchema:
        String(env.MYSQL_AUTO_MIGRATE_SCHEMA || 'true').toLowerCase() !== 'false',
    },
  };
}
