/**
 * Thin fetch wrapper around the NeoBank X API.
 * - attaches the bearer token from the auth store
 * - unwraps the `{ success, data }` envelope
 * - on 401, tries a single refresh-token rotation, then retries once
 */
import { ENV } from '../config/env';
import { useAuthStore } from '../store/authStore';

export class ApiError extends Error {
  constructor(public status: number, public messages: string[]) {
    super(messages.join(', '));
    this.name = 'ApiError';
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

let refreshing: Promise<boolean> | null = null;

async function doRefresh(): Promise<boolean> {
  const { refreshToken, setTokens, clearAuth } = useAuthStore.getState();
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${ENV.API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      clearAuth();
      return false;
    }
    const json = await res.json();
    setTokens({ accessToken: json.data.accessToken, refreshToken: json.data.refreshToken });
    return true;
  } catch {
    clearAuth();
    return false;
  }
}

async function request<T>(method: Method, path: string, body?: unknown, retry = true): Promise<T> {
  const token = useAuthStore.getState().accessToken;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ENV.API_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${ENV.API_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (res.status === 401 && retry) {
    // de-dupe concurrent refreshes
    refreshing = refreshing ?? doRefresh();
    const ok = await refreshing;
    refreshing = null;
    if (ok) return request<T>(method, path, body, false);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    const messages: string[] = json?.error ?? [json?.message ?? `Request failed (${res.status})`];
    throw new ApiError(res.status, Array.isArray(messages) ? messages : [String(messages)]);
  }
  return json.data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  del: <T>(path: string) => request<T>('DELETE', path),
};
