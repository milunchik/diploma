import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { RefreshReqDto } from '../dtos/req/refresh.req.dto';
import { TokenPort } from '../../../shared/domain/ports/token.port';
import { SessionRepository } from '../repositories/session.repository';
import { TokenPair } from '../../../shared/security/token.types';

@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly tokenPort: TokenPort,
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(dto: RefreshReqDto): Promise<TokenPair> {
    if (!dto.refreshToken) throw new UnauthorizedException('Invalid refresh token');
    let payload;
    try { payload = this.tokenPort.verifyRefreshToken(dto.refreshToken); }
    catch { throw new UnauthorizedException('Invalid refresh token'); }

    const hash = createHash('sha256').update(dto.refreshToken).digest('hex');
    const session = await this.sessionRepository.findByRefreshToken(hash);
    if (!session) throw new UnauthorizedException('Invalid refresh token');
    if (session.revokedAt) {
      await this.sessionRepository.revokeFamily(session.familyId);
      throw new UnauthorizedException('Refresh token reuse detected');
    }
    if (session.userId !== payload.userId || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = this.tokenPort.generateTokenPair({ userId: payload.userId, sessionId: payload.sessionId });

    const rotated = await this.sessionRepository.rotate(session.id, session.familyId, {
      userId: session.userId,
      refreshToken: createHash('sha256').update(tokens.refreshToken).digest('hex'),
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
      familyId: session.familyId,
    });
    if (!rotated) {
      await this.sessionRepository.revokeFamily(session.familyId);
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    return tokens;
  }
}
