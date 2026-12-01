import { apiRequest, clearAccessToken, restoreAccessToken, setAccessToken } from '../../../lib/api/client';
import type { AuthUser, TokenPair } from '../../../lib/api/types';

export const authService = {
  async signIn(email: string, password: string): Promise<TokenPair> {
    const result = await apiRequest<TokenPair>('/auth/signin', { method: 'POST', body: JSON.stringify({ email, password }) }, false);
    setAccessToken(result.accessToken);
    return result;
  },
  async signUp(email: string, name: string, password: string): Promise<TokenPair> {
    const result = await apiRequest<TokenPair>('/auth/signup', { method: 'POST', body: JSON.stringify({ email, name, password }) }, false);
    setAccessToken(result.accessToken);
    return result;
  },
  me: () => apiRequest<AuthUser>('/auth/me'),
  async restore(): Promise<AuthUser | null> {
    if (!(await restoreAccessToken())) return null;
    try { return await this.me(); } catch { clearAccessToken(); return null; }
  },
  logout: async () => { await apiRequest('/auth/logout', { method: 'POST' }, false).catch(() => undefined); clearAccessToken(); },
};
