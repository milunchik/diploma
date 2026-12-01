import { ApiError } from './errors';
import type { TokenPair } from './types';

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');
let accessToken: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;

async function readError(response: Response): Promise<ApiError> {
  const payload = (await response.json().catch(() => null)) as
    | { message?: string | string[]; code?: string; details?: Record<string, unknown> }
    | null;
  const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message;
  return new ApiError({
    message: message ?? `Request failed with status ${response.status}`,
    status: response.status,
    code: payload?.code,
    details: payload?.details,
  });
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = fetch(`${apiUrl}/api/v1/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
    .then(async (response) => {
      if (!response.ok) return null;
      const tokens = (await response.json()) as TokenPair;
      accessToken = tokens.accessToken;
      return accessToken;
    })
    .catch(() => null)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(`${apiUrl}/api/v1${path}`, {
    ...init,
    cache: init.cache ?? 'no-store',
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && retry && !path.startsWith('/auth/refresh')) {
    const refreshed = await refreshAccessToken();
    if (refreshed) return apiRequest<T>(path, init, false);
    accessToken = null;
  }
  if (!response.ok) throw await readError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function clearAccessToken() {
  accessToken = null;
}

export async function restoreAccessToken() {
  return refreshAccessToken();
}
