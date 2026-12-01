import { ConflictException, Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { SignupReqDto } from '../dtos/req/signup.req.dto';
import { FindUserByEmailService } from '../../user/services/find-user-by-email.service';
import { CreateUserService } from '../../user/services/create-user.service';
import { PasswordPort } from '../../../shared/domain/ports/password.port';
import { TokenPort } from '../../../shared/domain/ports/token.port';
import { SessionRepository } from '../repositories/session.repository';
import { TokenPair } from '../../../shared/security/token.types';

@Injectable()
export class SignupService {
  constructor(
    private readonly findUserByEmail: FindUserByEmailService,
    private readonly createUser: CreateUserService,
    private readonly passwordPort: PasswordPort,
    private readonly tokenPort: TokenPort,
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(dto: SignupReqDto): Promise<TokenPair> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.findUserByEmail.execute(email);
    if (existing) throw new ConflictException('Unable to register account');

    const hashedPassword = await this.passwordPort.hash(dto.password);

    let newUser;
    try {
      newUser = await this.createUser.execute({
        email,
        name: dto.name.trim(),
        passwordHash: hashedPassword,
        role: 'buyer',
      });
    } catch {
      throw new ConflictException('Unable to register account');
    }

    const familyId = randomUUID();
    const tokens = this.tokenPort.generateTokenPair({
      userId: newUser.id,
      sessionId: familyId,
    });

    await this.sessionRepository.create({
      userId: newUser.id,
      refreshToken: createHash('sha256').update(tokens.refreshToken).digest('hex'),
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
      familyId,
    });

    return tokens;
  }
}
