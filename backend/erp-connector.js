import crypto from 'node:crypto';

export function timingSafeEqualStr(a, b) {
  const left = String(a ?? '');
  const right = String(b ?? '');
  if (!left || !right) return false;
  const hashA = crypto.createHash('sha256').update(left).digest();
  const hashB = crypto.createHash('sha256').update(right).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function parseBudgetNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value);
  const raw = String(value || '').trim();
  if (!raw) return null;

  const croreMatch = raw.match(/([\d.]+)\s*cr/i);
  if (croreMatch) {
    const num = Number.parseFloat(croreMatch[1]);
    return Number.isFinite(num) ? Math.round(num * 10_000_000) : null;
  }

  const lacMatch = raw.match(/([\d.]+)\s*(?:lac|lakh|l)\b/i);
  if (lacMatch) {
    const num = Number.parseFloat(lacMatch[1]);
    return Number.isFinite(num) ? Math.round(num * 100_000) : null;
  }

  const numeric = Number(raw.replace(/[^\d.]/g, ''));
  return Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : null;
}

function parseFloorNumber(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  const num = Number.parseInt(raw.replace(/[^\d-]/g, ''), 10);
  return Number.isFinite(num) ? num : null;
}

function sanitizeFormulaText(value) {
  const str = String(value || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (!str) return '';
  // Neutralize spreadsheet formula injection characters when leads are exported to CSV/Excel
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function buildLeadNotes(lead, config) {
  const parts = [`Project: ${lead.projectName || config.projectName}`];
  if (lead.inquiryType) parts.push(`Inquiry: ${lead.inquiryType}`);
  if (lead.configuration) parts.push(`Config: ${lead.configuration}`);
  if (lead.minBudget || lead.maxBudget) {
    parts.push(`Budget: ${lead.minBudget || ''}${lead.maxBudget ? ` - ${lead.maxBudget}` : ''}`);
  }
  if (lead.visitDate) parts.push(`Visit Date: ${lead.visitDate}`);
  if (lead.preferredFloor) parts.push(`Preferred Floor: ${lead.preferredFloor}`);
  if (lead.payload?.notes) parts.push(`Notes: ${lead.payload.notes}`);
  return parts.join(' | ');
}

export function buildStandardWebhookPayload(lead, config) {
  return {
    lead_id: lead.leadId,
    project_key: lead.projectKey || config.projectKey,
    project_id: lead.projectId || config.portalClientId,
    project: lead.projectName || config.projectName,
    project_location: config.projectLocation,
    inquiry_type: sanitizeFormulaText(lead.inquiryType || 'New Booking Inquiry'),
    full_name: sanitizeFormulaText(lead.fullName),
    phone: lead.phone,
    email: lead.email || '',
    min_budget: parseBudgetNumber(lead.minBudget),
    max_budget: parseBudgetNumber(lead.maxBudget),
    configuration: sanitizeFormulaText(lead.configuration || config.defaultConfiguration),
    possession_status: sanitizeFormulaText(lead.possessionStatus || ''),
    locality_preferences: sanitizeFormulaText(lead.localityPreferences || ''),
    min_floor: parseFloorNumber(lead.minFloor),
    max_floor: parseFloorNumber(lead.maxFloor),
    preferred_floor: sanitizeFormulaText(lead.preferredFloor || ''),
    preferred_visit_date: lead.visitDate || '',
    feedback_rating: sanitizeFormulaText(lead.rating || ''),
    notes: buildLeadNotes(lead, config),
    source_domain: lead.sourceDomain || config.liveSiteUrl,
    source_page: lead.sourcePage || '/inquiry',
    submitted_at: lead.createdAt || new Date().toISOString(),
  };
}

export function mapWebhookPayload(lead, config) {
  const std = buildStandardWebhookPayload(lead, config);
  const provider = config.erpProvider;

  if (provider === 'erpnext') {
    return {
      doctype: 'Lead',
      lead_name: std.full_name,
      mobile_no: std.phone,
      email_id: std.email || undefined,
      source: 'Website',
      custom_lead_id: std.lead_id,
      custom_project_key: std.project_key,
      custom_project_id: std.project_id,
      custom_project_name: std.project,
      custom_configuration: std.configuration,
      notes: [{ note: std.notes }],
    };
  }

  if (provider === 'zoho') {
    const nameParts = std.full_name.split(/\s+/);
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : std.full_name;
    const firstName = nameParts.length > 1 ? nameParts[0] : '';
    return {
      data: [
        {
          First_Name: firstName,
          Last_Name: lastName,
          Phone: std.phone,
          Email: std.email || undefined,
          Lead_Source: 'Website',
          Project_Key: std.project_key,
          Project_ID: std.project_id,
          Project_Name: std.project,
          Lead_ID: std.lead_id,
          Description: std.notes,
        },
      ],
    };
  }

  if (provider === 'selldo') {
    return {
      sell_do: {
        form: {
          lead: {
            name: std.full_name,
            phone: std.phone,
            email: std.email,
            project_id: std.project_id,
            custom_lead_id: std.lead_id,
            custom_project_key: std.project_key,
          },
          note: { content: std.notes },
        },
        analytics: {
          source_domain: std.source_domain,
          source_page: std.source_page,
        },
      },
    };
  }

  if (provider === 'leadsquared') {
    return [
      { Attribute: 'FirstName', Value: std.full_name },
      { Attribute: 'Phone', Value: std.phone },
      { Attribute: 'EmailAddress', Value: std.email },
      { Attribute: 'Source', Value: 'Website' },
      { Attribute: 'mx_Project_ID', Value: std.project_id },
      { Attribute: 'mx_Project_Key', Value: std.project_key },
      { Attribute: 'mx_Project_Name', Value: std.project },
      { Attribute: 'mx_Lead_ID', Value: std.lead_id },
      { Attribute: 'Notes', Value: std.notes },
    ];
  }

  return std;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createErpConnector(config, storage, { fetchFn = globalThis.fetch } = {}) {
  const circuits = new Map();
  const inFlightLeadIds = new Set();
  let sweeperTimer = null;
  let sweeping = false;

  function getCircuit(url) {
    if (!circuits.has(url)) {
      circuits.set(url, {
        consecutiveFailures: 0,
        openUntilMs: 0,
        lastError: null,
      });
    }
    return circuits.get(url);
  }

  function isCircuitOpen(url) {
    if (!url) return false;
    const state = getCircuit(url);
    return state.openUntilMs > Date.now();
  }

  function recordSuccess(url) {
    const state = getCircuit(url);
    state.consecutiveFailures = 0;
    state.openUntilMs = 0;
    state.lastError = null;
  }

  function recordFailure(url, message, { tripCircuit = true } = {}) {
    if (!tripCircuit) return;
    const state = getCircuit(url);
    state.consecutiveFailures += 1;
    state.lastError = message;
    if (state.consecutiveFailures >= config.erpCircuitThreshold) {
      state.openUntilMs = Date.now() + config.erpCircuitCooldownMs;
    }
  }

  function sanitizeCircuitUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return `${parsed.origin}${parsed.pathname}`;
    } catch {
      return 'configured-erp-endpoint';
    }
  }

  function getOpenCircuits() {
    const now = Date.now();
    const open = [];
    for (const [url, state] of circuits.entries()) {
      if (state.openUntilMs > now) {
        open.push({
          endpoint: sanitizeCircuitUrl(url),
          consecutiveFailures: state.consecutiveFailures,
          reopensAt: new Date(state.openUntilMs).toISOString(),
        });
      }
    }
    return open;
  }

  function buildAuthHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Project-Key': config.projectKey,
      'X-Project-ID': config.portalClientId,
    };

    if (!config.erpApiKey) return headers;

    if (config.erpAuthType === 'api_key') {
      headers[config.erpApiKeyHeader || 'X-API-Key'] = config.erpApiKey;
    } else if (config.erpAuthType === 'basic') {
      const encoded = config.erpApiKey.includes(':')
        ? Buffer.from(config.erpApiKey).toString('base64')
        : config.erpApiKey;
      headers.Authorization = `Basic ${encoded}`;
    } else {
      headers.Authorization = `Bearer ${config.erpApiKey}`;
    }
    return headers;
  }

  async function pushLead(lead, { incrementRetry = false } = {}) {
    if (!config.erpApiUrl) {
      return { skipped: true, reason: 'pull_only_mode', status: lead.erpStatus || 'pending' };
    }

    if (inFlightLeadIds.has(lead.leadId)) {
      return { skipped: true, reason: 'already_in_flight', status: lead.erpStatus || 'pending' };
    }

    const url = config.erpApiUrl;
    if (isCircuitOpen(url)) {
      const attemptAt = new Date().toISOString();
      await storage.updateLeadErpStatus({
        leadId: lead.leadId,
        projectKey: config.projectKey,
        erpStatus: 'failed',
        incrementRetry,
        attemptAt,
        attemptInfo: { ok: false, reason: 'circuit_open' },
      });
      return { ok: false, status: 'failed', reason: 'circuit_open' };
    }

    inFlightLeadIds.add(lead.leadId);
    try {
      const payload = mapWebhookPayload(lead, config);
      const headers = buildAuthHeaders();
      const maxAttempts = 1 + Math.min(3, Math.max(0, config.erpPushRetries));

      let lastStatus = 0;
      let lastError = 'Unknown ERP error';

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.erpTimeoutMs);

        try {
          const response = await fetchFn(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: controller.signal,
            redirect: 'manual',
          });
          clearTimeout(timeoutId);
          lastStatus = response.status;

          if (response.status >= 300 && response.status < 400) {
            lastError = `Unexpected HTTP redirect (${response.status})`;
            recordFailure(url, lastError, { tripCircuit: false });
            break;
          }

          if (response.ok) {
            recordSuccess(url);
            const deleteResult = await storage.markLeadSyncedAndDelete({
              leadId: lead.leadId,
              projectKey: config.projectKey,
            });
            return {
              ok: true,
              status: 'synced',
              deleted: Boolean(deleteResult?.deleted),
              httpStatus: response.status,
            };
          }

          lastError = `HTTP ${response.status}`;
          const isRetryable = response.status >= 500 || response.status === 429;
          if (!isRetryable) {
            // Do not trip circuit breaker on 4xx validation errors (except 429)
            recordFailure(url, lastError, { tripCircuit: false });
            break;
          }

          recordFailure(url, lastError, { tripCircuit: true });
        } catch (err) {
          clearTimeout(timeoutId);
          lastError = err?.name === 'AbortError' ? 'Timeout' : err?.message || 'Network error';
          recordFailure(url, lastError, { tripCircuit: true });
        }

        if (attempt < maxAttempts) {
          await sleep(400 * attempt);
        }
      }

      const attemptAt = new Date().toISOString();
      await storage.updateLeadErpStatus({
        leadId: lead.leadId,
        projectKey: config.projectKey,
        erpStatus: 'failed',
        incrementRetry,
        attemptAt,
        attemptInfo: { ok: false, httpStatus: lastStatus || null, error: lastError },
      });

      return { ok: false, status: 'failed', httpStatus: lastStatus || null, error: lastError };
    } finally {
      inFlightLeadIds.delete(lead.leadId);
    }
  }

  async function runSweeperTick() {
    if (sweeping || !config.erpApiUrl || isCircuitOpen(config.erpApiUrl)) return;
    sweeping = true;
    try {
      const pendingLeads = await storage.getPendingErpLeads({
        maxRetries: config.erpSweeperMaxRetries,
        limit: 25,
      });
      const now = Date.now();
      for (const lead of pendingLeads) {
        if (isCircuitOpen(config.erpApiUrl)) break;
        if (inFlightLeadIds.has(lead.leadId)) continue;
        const retries = Number(lead.erpRetryCount || 0);
        const backoffMs = Math.min(30 * 60 * 1000, 60_000 * 2 ** retries);
        const lastMs = lead.lastErpAttemptAt ? Date.parse(lead.lastErpAttemptAt) : 0;
        if (lastMs && now - lastMs < backoffMs) {
          continue;
        }
        await pushLead(lead, { incrementRetry: true });
      }
    } catch {
      // Sweeper retries safely on next interval
    } finally {
      sweeping = false;
    }
  }

  function startSweeper() {
    if (!config.erpApiUrl || sweeperTimer) return;
    sweeperTimer = setInterval(() => {
      runSweeperTick().catch(() => {});
    }, config.erpSweeperIntervalMs);
    sweeperTimer.unref?.();
  }

  function stopSweeper() {
    if (sweeperTimer) {
      clearInterval(sweeperTimer);
      sweeperTimer = null;
    }
  }

  function authenticatePortalPull({ headers, query, body }) {
    const incomingClientId = String(
      query.id ||
        query.client_id ||
        query.project_id ||
        body?.id ||
        body?.client_id ||
        body?.project_id ||
        ''
    ).trim();

    if (incomingClientId && config.portalClientId && !timingSafeEqualStr(incomingClientId, config.portalClientId)) {
      return { ok: false, reason: 'client_id_mismatch' };
    }

    // Mode 1: Housing.com HMAC-SHA256 (id + current_time + hash)
    const hmacId = String(query.id || body?.id || '').trim();
    const currentTime = String(query.current_time || body?.current_time || '').trim();
    const hash = String(query.hash || body?.hash || '').trim();
    if (hmacId && currentTime && hash) {
      if (!config.housingSecretKey) {
        return { ok: false, reason: 'hmac_not_configured' };
      }
      if (!timingSafeEqualStr(hmacId, config.portalClientId)) {
        return { ok: false, reason: 'client_id_mismatch' };
      }
      const maxAgeSeconds = Math.max(30, Number(config.hmacMaxAgeSeconds) || 300);
      const tsNum = Number(currentTime);
      const tsMs = tsNum < 1e12 ? tsNum * 1000 : tsNum;
      if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > maxAgeSeconds * 1000) {
        return { ok: false, reason: 'hmac_timestamp_expired' };
      }
      const expectedHex = crypto
        .createHmac('sha256', config.housingSecretKey)
        .update(`${hmacId}${currentTime}`)
        .digest('hex');
      const expectedHexColon = crypto
        .createHmac('sha256', config.housingSecretKey)
        .update(`${hmacId}:${currentTime}`)
        .digest('hex');
      const expectedB64 = crypto
        .createHmac('sha256', config.housingSecretKey)
        .update(`${hmacId}${currentTime}`)
        .digest('base64');

      if (
        timingSafeEqualStr(hash.toLowerCase(), expectedHex) ||
        timingSafeEqualStr(hash.toLowerCase(), expectedHexColon) ||
        timingSafeEqualStr(hash, expectedB64)
      ) {
        return { ok: true, authMode: 'housing_hmac' };
      }
      return { ok: false, reason: 'invalid_hmac' };
    }

    // Mode 2: Header Authorization Bearer / X-API-Key
    const authHeader = String(headers.authorization || '').trim();
    const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.slice(7).trim()
      : '';
    const apiKeyHeader = String(headers['x-api-key'] || '').trim();

    if (config.portalApiToken) {
      if (bearerToken && timingSafeEqualStr(bearerToken, config.portalApiToken)) {
        return { ok: true, authMode: 'bearer_header' };
      }
      if (apiKeyHeader && timingSafeEqualStr(apiKeyHeader, config.portalApiToken)) {
        return { ok: true, authMode: 'api_key_header' };
      }
    }

    // Mode 3: Body token (and query token only if explicitly opted in via ALLOW_QUERY_TOKEN_AUTH=true)
    const bodyToken = String(
      body?.api_token ||
        body?.token ||
        body?.secret_key ||
        ''
    ).trim();

    if (config.portalApiToken && bodyToken && timingSafeEqualStr(bodyToken, config.portalApiToken)) {
      return { ok: true, authMode: 'body_token' };
    }

    if (config.allowQueryTokenAuth) {
      const queryToken = String(
        query.api_token ||
          query.token ||
          query.secret_key ||
          ''
      ).trim();
      if (config.portalApiToken && queryToken && timingSafeEqualStr(queryToken, config.portalApiToken)) {
        return { ok: true, authMode: 'query_token' };
      }
    }

    return { ok: false, reason: 'unauthorized' };
  }

  function formatPortalLead(lead) {
    return buildStandardWebhookPayload(lead, config);
  }

  return {
    pushLead,
    runSweeperTick,
    startSweeper,
    stopSweeper,
    getOpenCircuits,
    authenticatePortalPull,
    formatPortalLead,
  };
}
