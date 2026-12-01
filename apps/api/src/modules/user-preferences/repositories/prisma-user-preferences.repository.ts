import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import { UserPreferencesRecord, UserPreferencesRepository } from './user-preferences.repository';

const preferencesInclude = {
} satisfies Prisma.UserPreferencesInclude;

@Injectable()
export class PrismaUserPreferencesRepository extends UserPreferencesRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findByUser(userId: number): Promise<UserPreferencesRecord> {
    const preferences = await this.prisma.userPreferences.upsert({
      where: { userId },
      create: { userId },
      update: {},
      include: preferencesInclude,
    });
    const interests = await this.prisma.userInterest.findMany({
      where: { userId },
      include: { category: { select: { id: true, title: true, slug: true } } },
      orderBy: { category: { title: 'asc' } },
    });
    return { ...preferences, interests, categoryIds: interests.map((interest) => interest.categoryId) };
  }

  async update(
    userId: number,
    data: { personalizationEnabled?: boolean; categoryIds?: number[] },
  ): Promise<UserPreferencesRecord> {
    return this.prisma.$transaction(async (tx) => {
      if (data.categoryIds !== undefined) {
        const categoryIds = [...new Set(data.categoryIds)];
        const count = await tx.category.count({
          where: { id: { in: categoryIds }, isActive: true },
        });
        if (count !== categoryIds.length) throw new Error('INVALID_CATEGORY');
      }

      await tx.userPreferences.upsert({
        where: { userId },
        create: { userId, personalizationEnabled: data.personalizationEnabled ?? true },
        update: data.personalizationEnabled === undefined
          ? {}
          : { personalizationEnabled: data.personalizationEnabled },
      });

      if (data.categoryIds !== undefined) {
        await tx.userInterest.deleteMany({ where: { userId } });
        const categoryIds = [...new Set(data.categoryIds)];
        if (categoryIds.length > 0) {
          await tx.userInterest.createMany({
            data: categoryIds.map((categoryId) => ({ userId, categoryId })),
          });
        }
      }

      const preferences = await tx.userPreferences.findUniqueOrThrow({
        where: { userId },
        include: preferencesInclude,
      });
      const interests = await tx.userInterest.findMany({
        where: { userId },
        include: { category: { select: { id: true, title: true, slug: true } } },
        orderBy: { category: { title: 'asc' } },
      });
      return { ...preferences, interests, categoryIds: interests.map((interest) => interest.categoryId) };
    });
  }
}
