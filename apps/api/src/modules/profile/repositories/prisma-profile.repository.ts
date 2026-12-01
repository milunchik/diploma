import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import { ProfileRecord, ProfileRepository } from './profile.repository';

const profileSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class PrismaProfileRepository extends ProfileRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findById(userId: number): Promise<ProfileRecord | null> {
    return this.prisma.user.findUnique({ where: { id: userId }, select: profileSelect });
  }

  update(userId: number, data: Prisma.UserUpdateInput): Promise<ProfileRecord> {
    return this.prisma.user.update({ where: { id: userId }, data, select: profileSelect });
  }
}
