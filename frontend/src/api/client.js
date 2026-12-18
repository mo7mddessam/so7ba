import { translate, RATE_LIMIT_MESSAGE } from '../utils/errors.js';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
export const TOKEN_KEY = 'sohba_token';

export const tokenStore = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(t) {
    try { localStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ }
  },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
};

export class ApiError extends Error {
  constructor(status, message, raw) {
    super(message);
    this.status = status;
    this.raw = raw;
  }
}

const handlers = { onUnauthorized: null, onUnverified: null };
export function setApiHandlers(h) {
  Object.assign(handlers, h);
}

function buildUrl(path, query) {
  const url = new URL(API_URL + path);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }
  return url.toString();
}

/**
 * Thin fetch wrapper.
 *  - auth:false  → no Authorization header and no 401 redirect (login, register …)
 *  - form        → FormData body (multipart upload)
 */
export async function request(path, { method = 'GET', body, query, form, auth = true, signal } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(buildUrl(path, query), { method, headers, body: payload, signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'تعذر الاتصال بالسيرفر، اتأكد من الإنترنت وجرب تاني');
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch { data = null; }
  }

  if (res.ok) return data;

  const raw = data?.message;
  let message = translate(raw);
  if (res.status === 429) message = RATE_LIMIT_MESSAGE;
  else if (res.status >= 500 && !raw) message = translate('Internal server error');

  if (res.status === 401 && auth && token) {
    tokenStore.clear();
    handlers.onUnauthorized?.();
  }
  if (res.status === 403 && raw === 'Email not verified') handlers.onUnverified?.();

  throw new ApiError(res.status, message, raw);
}
