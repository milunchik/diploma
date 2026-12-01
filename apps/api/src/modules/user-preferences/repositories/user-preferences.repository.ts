import type { Category, UserPreferences } from '@prisma/client';

export type UserPreferencesRecord = UserPreferences & {
  interests: Array<{ userId: number; categoryId: number; createdAt: Date; category: Pick<Category, 'id' | 'title' | 'slug'> }>;
  categoryIds: number[];
};

export abstract class UserPreferencesRepository {
  abstract findByUser(userId: number): Promise<UserPreferencesRecord>;
  abstract update(
    userId: number,
    data: {
      personalizationEnabled?: boolean;
      categoryIds?: number[];
    },
  ): Promise<UserPreferencesRecord>;
}
