import { EMAIL_REGEX } from '../utils/validation';

const DEFAULT_API_BASE_URL = 'https://projects.advaityaprojects.com';
const DEFAULT_PROJECT_KEY = 'diwali-skyz';
const REQUEST_TIMEOUT_MS = 12_000;

export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL)
  .trim()
  .replace(/\/+$/, '');

export const PROJECT_KEY = String(import.meta.env.VITE_PROJECT_KEY || DEFAULT_PROJECT_KEY)
  .trim()
  .toLowerCase();

export const LEAD_CONFIRMATION_MESSAGE = 'Thank you! Your inquiry is confirmed.';

const VALIDATION_ERROR_MESSAGE = 'Please enter your name and a valid 10-digit phone number.';
const RATE_LIMIT_ERROR_MESSAGE = 'Too many requests. Please wait a few minutes and try again.';
const OFFLINE_ERROR_MESSAGE =
  'You appear to be offline. Please check your internet connection and try again.';
const UNAVAILABLE_ERROR_MESSAGE =
  'Unable to submit right now. Please try again in a moment or call us directly.';

export function extractPhoneDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

export function isValidLeadPhone(value) {
  const digits = extractPhoneDigits(value);
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidLeadEmail(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  return EMAIL_REGEX.test(trimmed);
}

export function parseBudgetRange(budget) {
  const normalized = String(budget || '').trim();
  if (!normalized || /flexible|any/i.test(normalized)) {
    return { minBudget: '', maxBudget: '' };
  }
  if (normalized === '1.10 Cr') {
    return { minBudget: '1.10 Cr', maxBudget: '1.10 Cr' };
  }
  if (normalized === '1.20 Cr') {
    return { minBudget: '1.20 Cr', maxBudget: '1.20 Cr' };
  }
  if (normalized === '1.30 Cr+') {
    return { minBudget: '1.30 Cr', maxBudget: '' };
  }
  return { minBudget: normalized, maxBudget: '' };
}

function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = Math.floor(Math.random() * 16);
    const val = char === 'x' ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
}

function createFriendlyError(message, status = 0) {
  const error = new Error(message);
  error.status = status;
  return error;
}

const OPTIONAL_FIELDS = [
  'email',
  'minBudget',
  'maxBudget',
  'configuration',
  'possessionStatus',
  'localityPreferences',
  'minFloor',
  'maxFloor',
  'preferredFloor',
  'inquiryType',
  'visitDate',
  'rating',
  'sourcePage',
];

export async function submitLead(fields) {
  const fullName = String(fields?.fullName || '').trim();
  const phoneDigits = extractPhoneDigits(fields?.phone);
  const email = String(fields?.email || '').trim();

  if (!fullName || !isValidLeadPhone(phoneDigits)) {
    throw createFriendlyError(VALIDATION_ERROR_MESSAGE, 400);
  }

  if (email && !isValidLeadEmail(email)) {
    throw createFriendlyError('Please enter a valid email address.', 400);
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw createFriendlyError(OFFLINE_ERROR_MESSAGE, 0);
  }

  const payload = {
    projectKey: PROJECT_KEY,
    fullName,
    phone: phoneDigits,
  };

  for (const key of OPTIONAL_FIELDS) {
    if (key === 'email') {
      if (email) payload.email = email;
      continue;
    }
    const raw = fields?.[key];
    if (raw === undefined || raw === null) continue;
    const value = typeof raw === 'string' ? raw.trim() : raw;
    if (value !== '') {
      payload[key] = value;
    }
  }

  if (!payload.sourcePage && typeof window !== 'undefined') {
    payload.sourcePage = window.location.pathname || '/';
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Project-Key': PROJECT_KEY,
        'Idempotency-Key': generateIdempotencyKey(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (response.status === 400) {
      throw createFriendlyError(VALIDATION_ERROR_MESSAGE, 400);
    }

    if (response.status === 429) {
      throw createFriendlyError(RATE_LIMIT_ERROR_MESSAGE, 429);
    }

    if (response.status === 200 || response.status === 201) {
      const data = await response.json().catch(() => null);
      if (data && data.success === true) {
        return {
          success: true,
          message: LEAD_CONFIRMATION_MESSAGE,
        };
      }
    }

    throw createFriendlyError(UNAVAILABLE_ERROR_MESSAGE, response.status);
  } catch (err) {
    if (err && typeof err.status === 'number' && err.status > 0) {
      throw err;
    }
    throw createFriendlyError(UNAVAILABLE_ERROR_MESSAGE, 0);
  } finally {
    clearTimeout(timeoutId);
  }
}
