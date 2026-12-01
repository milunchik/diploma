import { Injectable } from '@nestjs/common';
import { SessionRepository } from '../repositories/session.repository';

@Injectable()
export class LogoutService {
  constructor(private readonly sessionRepository: SessionRepository) {}

  async execute(sessionId: string): Promise<{ message: string }> {
    await this.sessionRepository.revokeFamily(sessionId);
    return { message: 'Successfully logged out' };
  }
}
