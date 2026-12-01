export type AuthUser = {
  id: number;
  email: string;
  name: string;
  role: 'buyer' | 'seller' | 'admin';
  status: 'active' | 'blocked';
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
let accessToken: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;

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
    .finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  const response = await fetch(`${apiUrl}/api/v1${path}`, { ...init, headers, credentials: 'include' });
  if (response.status === 401 && retry && !path.startsWith('/auth/refresh')) {
    const refreshed = await refreshAccessToken();
    if (refreshed) return request<T>(path, init, false);
  }
  if (!response.ok) throw new Error((await response.json().catch(() => null))?.message ?? 'Request failed');
  return (await response.json()) as T;
}

export const authService = {
  async signIn(email: string, password: string): Promise<TokenPair> {
    const result = await request<TokenPair>('/auth/signin', { method: 'POST', body: JSON.stringify({ email, password }) }, false);
    accessToken = result.accessToken;
    return result;
  },
  async signUp(email: string, name: string, password: string): Promise<TokenPair> {
    const result = await request<TokenPair>('/auth/signup', { method: 'POST', body: JSON.stringify({ email, name, password }) }, false);
    accessToken = result.accessToken;
    return result;
  },
  me: () => request<AuthUser>('/auth/me'),
  logout: async () => { await request('/auth/logout', { method: 'POST' }, false).catch(() => undefined); accessToken = null; },
};
