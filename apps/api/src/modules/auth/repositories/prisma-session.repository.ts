import { Injectable } from '@nestjs/common';
import { Session } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import {
  SessionRepository,
  CreateSessionData,
  UpdateSessionData,
  SessionEntity,
} from './session.repository';

@Injectable()
export class PrismaSessionRepository extends SessionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private toEntity(session: Session): SessionEntity {
    return new SessionEntity(
      session.id,
      session.userId,
      session.refreshTokenHash,
      session.familyId,
      session.expiresAt,
      session.revokedAt,
      session.reuseDetectedAt,
      session.lastUsedAt,
      session.deviceId ?? null,
      session.createdAt,
      session.updatedAt,
    );
  }

  async findById(id: number): Promise<SessionEntity | null> {
    const session = await this.prisma.session.findFirst({ where: { id } });
    return session ? this.toEntity(session) : null;
  }

  async findByRefreshToken(token: string): Promise<SessionEntity | null> {
    const session = await this.prisma.session.findFirst({
      where: { refreshTokenHash: token },
    });
    return session ? this.toEntity(session) : null;
  }

  async create(data: CreateSessionData): Promise<SessionEntity> {
    const session = await this.prisma.session.create({
      data: { userId: data.userId, refreshTokenHash: data.refreshToken, familyId: data.familyId, expiresAt: data.refreshTokenExpiresAt },
    });
    return this.toEntity(session);
  }

  async update(id: number, data: UpdateSessionData): Promise<SessionEntity> {
    const session = await this.prisma.session.update({
      where: { id },
      data: {
        refreshTokenHash: data.refreshTokenHash,
        revokedAt: data.revokedAt,
        lastUsedAt: data.lastUsedAt,
        reuseDetectedAt: data.reuseDetectedAt,
      },
    });
    return this.toEntity(session);
  }

  async deleteById(id: number): Promise<void> {
    await this.prisma.session.delete({ where: { id } });
  }

  async deleteAllByUserId(userId: number): Promise<void> {
    await this.prisma.session.deleteMany({ where: { userId } });
  }

  async deleteExpired(): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  async rotate(id: number, familyId: string, data: CreateSessionData): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const revoked = await tx.session.updateMany({ where: { id, revokedAt: null }, data: { revokedAt: new Date(), lastUsedAt: new Date() } });
      if (revoked.count !== 1) return false;
      await tx.session.create({ data: { userId: data.userId, refreshTokenHash: data.refreshToken, familyId, expiresAt: data.refreshTokenExpiresAt } });
      return true;
    });
  }

  async revokeFamily(familyId: string, reuseDetectedAt = new Date()): Promise<void> {
    await this.prisma.session.updateMany({ where: { familyId, revokedAt: null }, data: { revokedAt: reuseDetectedAt, reuseDetectedAt } });
  }
}
