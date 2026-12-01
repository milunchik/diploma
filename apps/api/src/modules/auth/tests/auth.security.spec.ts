import { UnauthorizedException } from '@nestjs/common';
import { RefreshTokenService } from '../services/refresh-token.service';
import { SigninService } from '../services/signin.service';
import { TokenPort } from '../../../shared/domain/ports/token.port';
import { PasswordPort } from '../../../shared/domain/ports/password.port';
import { SessionRepository } from '../repositories/session.repository';

describe('authentication security flows', () => {
  it('rotates a valid refresh token atomically', async () => {
    const repository = {
      findByRefreshToken: jest.fn().mockResolvedValue({ id: 1, userId: 7, familyId: 'family-1', expiresAt: new Date(Date.now() + 60_000), revokedAt: null }),
      rotate: jest.fn().mockResolvedValue(true),
      revokeFamily: jest.fn(),
    };
    const tokenPort = {
      verifyRefreshToken: jest.fn().mockReturnValue({ userId: 7, sessionId: 'family-1', type: 'refresh', jti: 'old' }),
      generateTokenPair: jest.fn().mockReturnValue({ accessToken: 'access', refreshToken: 'next', accessTokenExpiresAt: new Date(), refreshTokenExpiresAt: new Date(Date.now() + 60_000) }),
    };
    const service = new RefreshTokenService(tokenPort as never, repository as never);

    const result = await service.execute({ refreshToken: 'old-token' });

    expect(result.accessToken).toBe('access');
    expect(repository.rotate).toHaveBeenCalledWith(1, 'family-1', expect.objectContaining({ userId: 7, familyId: 'family-1' }));
  });

  it('revokes the token family when a rotated token is reused', async () => {
    const repository = {
      findByRefreshToken: jest.fn().mockResolvedValue({ id: 1, userId: 7, familyId: 'family-1', expiresAt: new Date(Date.now() + 60_000), revokedAt: new Date() }),
      revokeFamily: jest.fn().mockResolvedValue(undefined),
    };
    const tokenPort = { verifyRefreshToken: jest.fn().mockReturnValue({ userId: 7, sessionId: 'family-1', type: 'refresh', jti: 'old' }) };
    const service = new RefreshTokenService(tokenPort as never, repository as never);

    await expect(service.execute({ refreshToken: 'reused-token' })).rejects.toBeInstanceOf(UnauthorizedException);
    expect(repository.revokeFamily).toHaveBeenCalledWith('family-1');
  });

  it('does not reveal whether an account exists during sign-in', async () => {
    const users = { execute: jest.fn().mockResolvedValue(null) };
    const service = new SigninService(
      users as never,
      {} as PasswordPort,
      {} as TokenPort,
      {} as SessionRepository,
    );

    await expect(service.execute({ email: 'missing@example.com', password: 'bad-password' })).rejects.toThrow('Invalid credentials');
  });
});
