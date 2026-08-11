/**
 * Axios API client — single instance shared by all feature services.
 *
 * Responsibilities:
 *  - Sets base URL from VITE_API_URL env var.
 *  - Sends httpOnly auth cookies on every request (withCredentials).
 *  - Attaches the double-submit CSRF token to mutating requests.
 *  - On 401 silently attempts a token refresh once, then retries.
 */
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

function getCsrfToken(): string | undefined {
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

const MUTATING = new Set(['post', 'put', 'patch', 'delete']);

api.interceptors.request.use((config) => {
  if (config.method && MUTATING.has(config.method.toLowerCase())) {
    const csrf = getCsrfToken();
    if (csrf) config.headers['X-CSRF-Token'] = csrf;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isRefreshCall = original?.url?.includes('/auth/refresh');
    if (error.response?.status === 401 && original && !original._retry && !isRefreshCall) {
      original._retry = true;
      try {
        await api.post('/auth/refresh');
        return api(original);
      } catch {
        // Refresh failed — session is gone; caller handles redirect.
      }
    }
    return Promise.reject(error);
  }
);
