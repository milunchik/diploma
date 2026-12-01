import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { SigninReqDto } from '../dtos/req/signin.req.dto';
import { FindUserByEmailService } from '../../user/services/find-user-by-email.service';
import { PasswordPort } from '../../../shared/domain/ports/password.port';
import { TokenPort } from '../../../shared/domain/ports/token.port';
import { SessionRepository } from '../repositories/session.repository';
import { TokenPair } from '../../../shared/security/token.types';

@Injectable()
export class SigninService {
  constructor(
    private readonly findUserByEmail: FindUserByEmailService,
    private readonly passwordPort: PasswordPort,
    private readonly tokenPort: TokenPort,
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(dto: SigninReqDto): Promise<TokenPair> {
    const user = await this.findUserByEmail.execute(dto.email.trim().toLowerCase());

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await this.passwordPort.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isMatch || user.status !== 'active') {
      throw new UnauthorizedException('Invalid credentials');
    }

    const familyId = randomUUID();
    const tokens = this.tokenPort.generateTokenPair({
      userId: user.id,
      sessionId: familyId,
    });

    await this.sessionRepository.create({
      userId: user.id,
      refreshToken: createHash('sha256').update(tokens.refreshToken).digest('hex'),
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
      familyId,
    });

    return tokens;
  }
}
