export interface AccessTokenPayload {
  userId: number;
  sessionId: string;
  type: 'access' | 'refresh';
  jti: string;
}

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
};

export type AccessTokenPair = {
  accessToken: string;
  accessTokenExpiresAt: Date;
};

export type RefreshTokenPair = {
  refreshToken: string;
  refreshTokenExpiresAt: Date;
};
