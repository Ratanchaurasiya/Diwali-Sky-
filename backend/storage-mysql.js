import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
const PULL_LOG_KEEP_LIMIT = 500;
const PULL_LOG_QUEUE_MAX = 200;
const DEDUPE_WINDOW_MS = 15_000;

function cleanInputText(value, maxLen) {
  return String(value || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export class DatabaseUnavailableError extends Error {
  constructor(message = 'Database service is temporarily unavailable.', cause = null) {
    super(message);
    this.name = 'DatabaseUnavailableError';
    this.statusCode = 503;
    this.cause = cause;
  }
}

export function parseJsonSafe(raw) {
  if (raw === null || raw === undefined) return {};
  if (typeof raw === 'object') return raw;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return {};
}

export function normalizePhoneDigits(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function generateLeadId(prefix, date = new Date(), hexBytes = 2) {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(hexBytes).toString('hex').toUpperCase();
  return `${prefix}-${yyyy}${mm}${dd}-${rand}`;
}

function parseMysqlUrl(rawUrl) {
  const url = new URL(rawUrl);
  return {
    host: url.hostname || '127.0.0.1',
    port: Number.parseInt(url.port || '3306', 10) || 3306,
    user: decodeURIComponent(url.username || 'root'),
    password: decodeURIComponent(url.password || ''),
    database: decodeURIComponent((url.pathname || '/real_estate_leads').replace(/^\/+/, '')),
  };
}

function buildPoolOptions(config) {
  const m = config.mysql;
  const conn = m.url
    ? parseMysqlUrl(m.url)
    : {
        host: m.host,
        port: m.port,
        user: m.user,
        password: m.password,
        database: m.database,
      };

  const poolLimit = Math.max(1, Number(m.poolLimit || 10));
  const options = {
    host: conn.host,
    port: conn.port,
    user: conn.user,
    password: conn.password,
    database: conn.database,
    charset: 'UTF8MB4_0900_AI_CI',
    connectionLimit: poolLimit,
    maxIdle: Math.min(5, poolLimit),
    idleTimeout: 60000,
    waitForConnections: true,
    queueLimit: 100,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    gracefulEnd: true,
    timezone: 'Z',
    supportBigNumbers: true,
    connectTimeout: 8000,
    connectAttributes: {
      program_name: 'merged-realestate-webapp',
      app_project_key: config.projectKey,
    },
  };

  if (m.ssl) {
    const sslConfig = {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: m.sslRejectUnauthorized,
    };
    if (m.sslCaPath && fs.existsSync(m.sslCaPath)) {
      sslConfig.ca = fs.readFileSync(m.sslCaPath, 'utf8');
    }
    options.ssl = sslConfig;
  } else {
    if (!LOOPBACK_HOSTS.has(conn.host)) {
      console.warn(
        `[security] Connecting to non-loopback MySQL host "${conn.host}" without TLS (MYSQL_SSL=false). Enable MYSQL_SSL=true in production.`
      );
    }
    if (m.serverPublicKeyPath && fs.existsSync(m.serverPublicKeyPath)) {
      options.rsaPublicKey = fs.readFileSync(m.serverPublicKeyPath, 'utf8');
    } else if (LOOPBACK_HOSTS.has(conn.host) || m.allowPublicKeyRetrieval) {
      options.allowPublicKeyRetrieval = true;
    }
  }

  return { options, conn };
}

function mapLeadRow(row) {
  if (!row) return null;
  const payload = parseJsonSafe(row.payload_json);
  return {
    id: Number(row.id),
    leadId: row.lead_id,
    projectKey: row.project_key,
    projectId: row.project_id,
    projectName: row.project_name,
    fullName: row.full_name,
    phone: row.phone,
    phoneDigits: row.phone_digits,
    email: row.email,
    minBudget: row.min_budget,
    maxBudget: row.max_budget,
    configuration: row.configuration,
    possessionStatus: row.possession_status,
    localityPreferences: row.locality_preferences,
    minFloor: row.min_floor,
    maxFloor: row.max_floor,
    preferredFloor: row.preferred_floor,
    inquiryType: row.inquiry_type,
    visitDate: row.visit_date,
    rating: row.rating,
    sourceDomain: row.source_domain,
    sourcePage: row.source_page,
    createdAt: row.created_at,
    createdAtMs: Number(row.created_at_ms),
    erpStatus: row.erp_status,
    erpRetryCount: Number(row.erp_retry_count || 0),
    lastErpAttemptAt: row.last_erp_attempt_at || null,
    lastPulledAt: row.last_pulled_at || null,
    payload,
  };
}

export function createMySQLStorage(config, { poolOverride = null, schemaSqlPath = null } = {}) {
  const { options, conn } = buildPoolOptions(config);
  const pool = poolOverride || mysql.createPool(options);

  let schemaInitialized = false;
  let initPromise = null;
  let lastServerVersion = null;
  let closed = false;
  const pullLogQueue = [];
  let flushTimer = null;
  let flushing = false;

  const resolvedSchemaPath =
    schemaSqlPath || path.join(import.meta.dirname, 'schema.sql');

  async function runSchemaMigration() {
    if (config.mysql.autoMigrateSchema && fs.existsSync(resolvedSchemaPath)) {
      const rawSql = fs.readFileSync(resolvedSchemaPath, 'utf8');
      const statements = rawSql
        .split(/;\s*(?:\r?\n|$)/)
        .map((stmt) =>
          stmt
            .split(/\r?\n/)
            .filter((line) => !line.trim().startsWith('--'))
            .join('\n')
            .trim()
        )
        .filter(Boolean);

      for (const stmt of statements) {
        await pool.query(stmt);
      }
    }

    await pool.query(
      `INSERT INTO projects (
        project_key, project_name, lead_prefix, city, location, default_configuration, portal_client_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        project_name = VALUES(project_name),
        lead_prefix = VALUES(lead_prefix),
        city = VALUES(city),
        location = VALUES(location),
        default_configuration = VALUES(default_configuration),
        portal_client_id = VALUES(portal_client_id)`,
      [
        config.projectKey,
        config.projectName,
        config.projectPrefix,
        config.projectCity,
        config.projectLocation,
        config.defaultConfiguration,
        config.portalClientId,
      ]
    );
  }

  async function ensureReady() {
    if (closed) {
      throw new DatabaseUnavailableError('Database pool has been closed.');
    }
    if (schemaInitialized) return;
    if (initPromise) {
      await initPromise;
      return;
    }

    initPromise = (async () => {
      try {
        const [rows] = await pool.query('SELECT VERSION() AS version');
        lastServerVersion = rows?.[0]?.version || '9.7.4.1';
        await runSchemaMigration();
        schemaInitialized = true;
      } catch (err) {
        schemaInitialized = false;
        throw new DatabaseUnavailableError('MySQL database is unreachable.', err);
      } finally {
        initPromise = null;
      }
    })();

    await initPromise;
  }

  async function pingHealth() {
    try {
      await ensureReady();
      const [versionRows] = await pool.query('SELECT VERSION() AS version');
      lastServerVersion = versionRows?.[0]?.version || lastServerVersion || '9.7.4.1';
      const [countRows] = await pool.query(
        'SELECT COUNT(*) AS total FROM leads WHERE project_key = ?',
        [config.projectKey]
      );
      return {
        connected: true,
        serverVersion: lastServerVersion,
        charset: 'UTF8MB4_0900_AI_CI',
        host: conn.host,
        port: conn.port,
        database: conn.database,
        poolLimit: options.connectionLimit,
        totalSavedLeads: Number(countRows?.[0]?.total || 0),
      };
    } catch (err) {
      return {
        connected: false,
        serverVersion: lastServerVersion,
        charset: 'UTF8MB4_0900_AI_CI',
        host: conn.host,
        port: conn.port,
        database: conn.database,
        poolLimit: options.connectionLimit,
        totalSavedLeads: 0,
        error: err instanceof Error ? err.message : 'Connection failed',
      };
    }
  }

  function isConnectionError(err) {
    const code = err?.code || '';
    return (
      code === 'ECONNREFUSED' ||
      code === 'PROTOCOL_CONNECTION_LOST' ||
      code === 'ETIMEDOUT' ||
      code === 'ENOTFOUND' ||
      code === 'ECONNRESET' ||
      code === 'EPIPE' ||
      code === 'ER_CON_COUNT_ERROR'
    );
  }

  async function runQuery(sql, params = []) {
    await ensureReady();
    try {
      return await pool.query(sql, params);
    } catch (err) {
      if (isConnectionError(err)) {
        schemaInitialized = false;
        throw new DatabaseUnavailableError('MySQL connection lost during query.', err);
      }
      throw err;
    }
  }

  async function withTransaction(fn) {
    await ensureReady();
    let connection;
    try {
      connection = await pool.getConnection();
    } catch (err) {
      if (isConnectionError(err)) {
        schemaInitialized = false;
        throw new DatabaseUnavailableError('MySQL database is unreachable.', err);
      }
      throw err;
    }

    try {
      await connection.beginTransaction();
      const result = await fn(connection);
      await connection.commit();
      return result;
    } catch (err) {
      try {
        await connection.rollback();
      } catch {
        // Ignore rollback failure after dropped socket
      }
      if (err instanceof DatabaseUnavailableError) throw err;
      if (isConnectionError(err)) {
        schemaInitialized = false;
        throw new DatabaseUnavailableError('MySQL connection lost during transaction.', err);
      }
      throw err;
    } finally {
      connection.release();
    }
  }

  async function createLead(input) {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const phoneDigits = normalizePhoneDigits(input.phone);
    const sourcePage = String(input.sourcePage || '/inquiry').trim().slice(0, 160) || '/inquiry';
    const sourceDomain = String(input.sourceDomain || config.liveSiteUrl || '').trim().slice(0, 200);
    const configuration = String(
      input.configuration || config.defaultConfiguration || ''
    ).trim();

    return withTransaction(async (connection) => {
      const dedupeThreshold = nowMs - DEDUPE_WINDOW_MS;
      const [existingRows] = await connection.query(
        `SELECT * FROM leads
         WHERE project_key = ? AND phone_digits = ? AND source_page = ? AND created_at_ms >= ?
         ORDER BY id DESC
         LIMIT 1`,
        [config.projectKey, phoneDigits, sourcePage, dedupeThreshold]
      );

      if (existingRows && existingRows.length > 0) {
        return {
          deduplicated: true,
          lead: mapLeadRow(existingRows[0]),
        };
      }

      const fullName = cleanInputText(input.fullName, 120);
      const phone = cleanInputText(input.phone, 32);
      const email = cleanInputText(input.email, 160);
      const minBudget = cleanInputText(input.minBudget, 32);
      const maxBudget = cleanInputText(input.maxBudget, 32);
      const possessionStatus = cleanInputText(input.possessionStatus, 80);
      const localityPreferences = cleanInputText(input.localityPreferences, 160);
      const minFloor = cleanInputText(input.minFloor, 16);
      const maxFloor = cleanInputText(input.maxFloor, 16);
      const preferredFloor = cleanInputText(input.preferredFloor, 80);
      const inquiryType = cleanInputText(input.inquiryType || 'New Booking Inquiry', 100);
      const visitDate = cleanInputText(input.visitDate, 32);
      const rating = cleanInputText(input.rating, 80);
      const notes = cleanInputText(input.notes || input.message, 1000);

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const hexBytes = attempt === 0 ? 2 : 3;
        const leadId = generateLeadId(config.projectPrefix, new Date(nowMs), hexBytes);

        const payloadObject = {
          leadId,
          projectKey: config.projectKey,
          projectId: config.portalClientId,
          projectName: config.projectName,
          fullName,
          phone,
          phoneDigits,
          email,
          minBudget,
          maxBudget,
          configuration,
          possessionStatus,
          localityPreferences,
          minFloor,
          maxFloor,
          preferredFloor,
          inquiryType,
          visitDate,
          rating,
          notes,
          sourceDomain,
          sourcePage,
          createdAt: nowIso,
          erpStatus: 'pending',
          erpAttempts: [],
        };

        try {
          const [insertResult] = await connection.query(
            `INSERT INTO leads (
              lead_id, project_key, project_id, project_name, full_name, phone, phone_digits,
              email, min_budget, max_budget, configuration, possession_status, locality_preferences,
              min_floor, max_floor, preferred_floor, inquiry_type, visit_date, rating,
              source_domain, source_page, created_at, created_at_ms, erp_status, erp_retry_count,
              last_erp_attempt_at, last_pulled_at, payload_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              leadId,
              config.projectKey,
              config.portalClientId,
              config.projectName,
              fullName,
              phone,
              phoneDigits,
              email,
              minBudget,
              maxBudget,
              configuration,
              possessionStatus,
              localityPreferences,
              minFloor,
              maxFloor,
              preferredFloor,
              inquiryType,
              visitDate,
              rating,
              sourceDomain,
              sourcePage,
              nowIso,
              nowMs,
              'pending',
              0,
              null,
              null,
              JSON.stringify(payloadObject),
            ]
          );

          const [createdRows] = await connection.query('SELECT * FROM leads WHERE id = ? LIMIT 1', [
            insertResult.insertId,
          ]);
          return {
            deduplicated: false,
            lead: mapLeadRow(createdRows[0]),
          };
        } catch (err) {
          if ((err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062) && attempt < 4) {
            continue;
          }
          throw err;
        }
      }

      throw new Error('Failed to generate unique lead_id after retries.');
    });
  }

  async function getLeadById(leadId, projectKey = config.projectKey) {
    const [rows] = await runQuery(
      'SELECT * FROM leads WHERE lead_id = ? AND project_key = ? LIMIT 1',
      [leadId, projectKey]
    );
    return rows?.[0] ? mapLeadRow(rows[0]) : null;
  }

  async function getLeads({ limit = 50, offset = 0, scopeAll = false } = {}) {
    const safeLimit = Math.min(200, Math.max(1, Number(limit) || 50));
    const safeOffset = Math.max(0, Number(offset) || 0);

    const whereClause = scopeAll ? '' : 'WHERE project_key = ?';
    const whereParams = scopeAll ? [] : [config.projectKey];

    const [aggRows] = await runQuery(
      `SELECT COUNT(*) AS total, COALESCE(MAX(id), 0) AS max_id, COALESCE(MAX(created_at_ms), 0) AS max_ms
       FROM leads ${whereClause}`,
      whereParams
    );

    const total = Number(aggRows?.[0]?.total || 0);
    const maxId = Number(aggRows?.[0]?.max_id || 0);
    const maxMs = Number(aggRows?.[0]?.max_ms || 0);

    const [rows] = await runQuery(
      `SELECT * FROM leads ${whereClause}
       ORDER BY created_at_ms DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...whereParams, safeLimit, safeOffset]
    );

    const etagBase = `${scopeAll ? 'all' : config.projectKey}:${total}:${maxId}:${maxMs}:${safeLimit}:${safeOffset}`;
    const etag = `"${crypto.createHash('sha1').update(etagBase).digest('hex')}"`;

    return {
      total,
      limit: safeLimit,
      offset: safeOffset,
      etag,
      leads: (rows || []).map(mapLeadRow),
    };
  }

  async function updateLeadErpStatus({
    leadId,
    projectKey = config.projectKey,
    erpStatus,
    incrementRetry = false,
    attemptAt = new Date().toISOString(),
    attemptInfo = null,
  }) {
    return withTransaction(async (connection) => {
      const [rows] = await connection.query(
        'SELECT * FROM leads WHERE lead_id = ? AND project_key = ? LIMIT 1',
        [leadId, projectKey]
      );
      if (!rows || rows.length === 0) return null;

      const existing = rows[0];
      const payload = parseJsonSafe(existing.payload_json);
      const nextRetryCount = incrementRetry
        ? Number(existing.erp_retry_count || 0) + 1
        : Number(existing.erp_retry_count || 0);

      const attempts = Array.isArray(payload.erpAttempts) ? [...payload.erpAttempts] : [];
      if (attemptInfo) {
        attempts.push({ ...attemptInfo, at: attemptAt });
      }

      const updatedPayload = {
        ...payload,
        erpStatus,
        lastErpAttemptAt: attemptAt,
        erpRetryCount: nextRetryCount,
        erpAttempts: attempts.slice(-20),
      };

      await connection.query(
        `UPDATE leads
         SET erp_status = ?, erp_retry_count = ?, last_erp_attempt_at = ?, payload_json = ?
         WHERE id = ? AND project_key = ?`,
        [
          erpStatus,
          nextRetryCount,
          attemptAt,
          JSON.stringify(updatedPayload),
          existing.id,
          projectKey,
        ]
      );

      const [refreshed] = await connection.query('SELECT * FROM leads WHERE id = ? LIMIT 1', [
        existing.id,
      ]);
      return mapLeadRow(refreshed[0]);
    });
  }

  async function getPendingErpLeads({ maxRetries = 8, limit = 25 } = {}) {
    const [rows] = await runQuery(
      `SELECT * FROM leads
       WHERE project_key = ?
         AND erp_status IN ('pending', 'failed')
         AND erp_retry_count < ?
       ORDER BY created_at_ms ASC
       LIMIT ?`,
      [config.projectKey, maxRetries, limit]
    );
    return (rows || []).map(mapLeadRow);
  }

  async function pullPortalLeads({ startDate = null, endDate = null, limit = 200 } = {}) {
    const startMs = startDate ? Date.parse(startDate) : null;
    const endMs = endDate ? Date.parse(endDate) : null;
    const safeLimit = Math.min(500, Math.max(1, Number(limit) || 200));

    return withTransaction(async (connection) => {
      const conditions = ['project_key = ?'];
      const params = [config.projectKey];

      if (Number.isFinite(startMs)) {
        conditions.push('created_at_ms >= ?');
        params.push(startMs);
      }
      if (Number.isFinite(endMs)) {
        conditions.push('created_at_ms <= ?');
        params.push(endMs);
      }

      const [rows] = await connection.query(
        `SELECT * FROM leads
         WHERE ${conditions.join(' AND ')}
         ORDER BY created_at_ms DESC, id DESC
         LIMIT ?`,
        [...params, safeLimit]
      );

      const nowIso = new Date().toISOString();
      if (rows && rows.length > 0) {
        const ids = rows.map((r) => r.id);
        await connection.query(
          `UPDATE leads
           SET erp_status = 'synced', last_pulled_at = ?
           WHERE project_key = ? AND id IN (${ids.map(() => '?').join(',')})`,
          [nowIso, config.projectKey, ...ids]
        );
      }

      return (rows || []).map((row) => {
        const mapped = mapLeadRow(row);
        return {
          ...mapped,
          erpStatus: 'synced',
          lastPulledAt: nowIso,
        };
      });
    });
  }

  async function getProjectsSummary() {
    const [rows] = await runQuery(
      `SELECT
         p.project_key,
         p.project_name,
         p.lead_prefix,
         p.city,
         p.location,
         p.default_configuration,
         p.portal_client_id,
         p.created_at,
         p.updated_at,
         COUNT(l.id) AS total_leads,
         SUM(CASE WHEN l.erp_status = 'synced' THEN 1 ELSE 0 END) AS synced_leads,
         SUM(CASE WHEN l.erp_status IN ('pending', 'failed') THEN 1 ELSE 0 END) AS pending_leads
       FROM projects p
       LEFT JOIN leads l ON l.project_key = p.project_key
       GROUP BY p.project_key
       ORDER BY p.project_key ASC`
    );

    return (rows || []).map((r) => ({
      projectKey: r.project_key,
      projectName: r.project_name,
      leadPrefix: r.lead_prefix,
      city: r.city,
      location: r.location,
      defaultConfiguration: r.default_configuration,
      portalClientId: r.portal_client_id,
      totalLeads: Number(r.total_leads || 0),
      syncedLeads: Number(r.synced_leads || 0),
      pendingLeads: Number(r.pending_leads || 0),
    }));
  }

  async function writePullLogBatch(entries) {
    if (!entries || entries.length === 0) return;
    await ensureReady();

    for (const entry of entries) {
      await pool.query(
        `INSERT INTO pull_logs (
          timestamp, project_key, status, endpoint, method, auth_mode, leads_returned, client_ip, payload_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          entry.timestamp,
          entry.projectKey || config.projectKey,
          entry.status,
          entry.endpoint || '',
          entry.method || 'GET',
          entry.authMode || '',
          entry.leadsReturned || 0,
          entry.clientIp || '',
          JSON.stringify(entry.payload || {}),
        ]
      );
    }

    // 2-step trim to latest 500 rows per project_key (avoids MySQL error 1093)
    const [cutoffRows] = await pool.query(
      `SELECT id FROM pull_logs
       WHERE project_key = ?
       ORDER BY id DESC
       LIMIT 1 OFFSET ?`,
      [config.projectKey, PULL_LOG_KEEP_LIMIT]
    );

    if (cutoffRows && cutoffRows.length > 0) {
      const cutoffId = cutoffRows[0].id;
      await pool.query('DELETE FROM pull_logs WHERE project_key = ? AND id <= ?', [
        config.projectKey,
        cutoffId,
      ]);
    }
  }

  async function flushPullLogs() {
    if (flushing || pullLogQueue.length === 0) return;
    flushing = true;
    const batch = pullLogQueue.splice(0, pullLogQueue.length);
    try {
      await writePullLogBatch(batch);
    } catch {
      // Drop oldest logs rather than crashing if MySQL is temporarily unreachable
    } finally {
      flushing = false;
    }
  }

  function recordPullLog(entry) {
    if (pullLogQueue.length >= PULL_LOG_QUEUE_MAX) {
      pullLogQueue.shift();
    }
    pullLogQueue.push({
      timestamp: new Date().toISOString(),
      projectKey: config.projectKey,
      ...entry,
    });
    if (pullLogQueue.length >= 10) {
      flushPullLogs().catch(() => {});
      return;
    }
    if (!flushTimer) {
      flushTimer = setTimeout(() => {
        flushTimer = null;
        flushPullLogs().catch(() => {});
      }, 1000);
      flushTimer.unref?.();
    }
  }

  async function close() {
    closed = true;
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    await flushPullLogs();
    await pool.end();
  }

  return {
    ensureReady,
    pingHealth,
    createLead,
    getLeadById,
    getLeads,
    updateLeadErpStatus,
    getPendingErpLeads,
    pullPortalLeads,
    getProjectsSummary,
    recordPullLog,
    flushPullLogs,
    close,
  };
}
