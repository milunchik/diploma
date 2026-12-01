import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import {
  AccessTokenPayload,
  TokenPair,
  AccessTokenPair,
  RefreshTokenPair,
} from './token.types';
import { AppConfigService } from '../../infrastructure/config/config.service';
import ms, { StringValue } from 'ms';
import { TokenPort } from '../domain/ports';

@Injectable()
export class TokenService extends TokenPort {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessSecretLife: StringValue;
  private readonly refreshSecretLife: StringValue;

  constructor(private readonly config: AppConfigService) {
    super();
    const { secret, refreshSecret, secretLife, refreshSecretLife } =
      this.config.auth;

    this.accessSecret = secret;
    this.refreshSecret = refreshSecret;
    this.accessSecretLife = secretLife as StringValue;
    this.refreshSecretLife = refreshSecretLife as StringValue;
  }

  generateAccessToken(payload: Omit<AccessTokenPayload, 'type' | 'jti'>): AccessTokenPair {
    const accessLifeMs = ms(this.accessSecretLife);
    const expiresAt = new Date(Date.now() + accessLifeMs);

    return {
      accessToken: jwt.sign({ ...payload, type: 'access', jti: randomUUID() }, this.accessSecret, {
        expiresIn: this.accessSecretLife,
      }),
      accessTokenExpiresAt: expiresAt,
    };
  }

  generateRefreshToken(payload: Omit<AccessTokenPayload, 'type' | 'jti'>): RefreshTokenPair {
    const refreshLifeMs = ms(this.refreshSecretLife);
    const expiresAt = new Date(Date.now() + refreshLifeMs);

    return {
      refreshToken: jwt.sign({ ...payload, type: 'refresh', jti: randomUUID() }, this.refreshSecret, {
        expiresIn: this.refreshSecretLife,
      }),
      refreshTokenExpiresAt: expiresAt,
    };
  }

  generateTokenPair(payload: Omit<AccessTokenPayload, 'type' | 'jti'>): TokenPair {
    const accessData = this.generateAccessToken(payload);
    const refreshData = this.generateRefreshToken(payload);

    return {
      ...accessData,
      ...refreshData,
    };
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    const payload = jwt.verify(token, this.accessSecret) as AccessTokenPayload;
    if (payload.type !== 'access' || !payload.userId || !payload.sessionId) throw new Error('Invalid access token');
    return payload;
  }

  verifyRefreshToken(
    token: string,
  ): AccessTokenPayload {
    const payload = jwt.verify(token, this.refreshSecret) as AccessTokenPayload;
    if (payload.type !== 'refresh' || !payload.userId || !payload.sessionId) throw new Error('Invalid refresh token');
    return payload;
  }
}
