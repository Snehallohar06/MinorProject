import axios from 'axios';

const DEFAULT_API_URL = 'http://localhost:5000/api';

/**
 * Normalize VITE_API_URL so accidental leading bullets/hyphens/quotes/whitespace
 * (e.g. "- https://...") or trailing slashes never resolve API calls as relative paths.
 */
export function normalizeApiBaseUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return DEFAULT_API_URL;

  const cleaned = rawUrl
    .trim()
    .replace(/^['"`]+|['"`]+$/g, '')
    .replace(/^[-\s•*]+/, '')
    .trim()
    .replace(/\/+$/, '');

  if (!cleaned) return DEFAULT_API_URL;

  if (/^https?:\/\//i.test(cleaned) || cleaned.startsWith('/')) {
    return cleaned;
  }

  return DEFAULT_API_URL;
}

export const API_BASE = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

export const SOCKET_URL = /^https?:\/\//i.test(API_BASE)
  ? API_BASE.replace(/\/api\/?$/i, '')
  : (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000');

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('visiontrack_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
