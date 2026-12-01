import { AccessTokenPayload, TokenPair } from '../../security';

export abstract class TokenPort {
  abstract generateTokenPair(
    payload: Omit<AccessTokenPayload, 'type' | 'jti'>,
  ): TokenPair;
  abstract verifyAccessToken(token: string): AccessTokenPayload;
  abstract verifyRefreshToken(
    token: string,
  ): AccessTokenPayload & { iat?: number; exp?: number };
}
