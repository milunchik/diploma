import type { Prisma, User } from '@prisma/client';

export type ProfileRecord = Pick<User, 'id' | 'email' | 'name' | 'phone' | 'role' | 'status' | 'createdAt' | 'updatedAt'>;

export abstract class ProfileRepository {
  abstract findById(userId: number): Promise<ProfileRecord | null>;
  abstract update(userId: number, data: Prisma.UserUpdateInput): Promise<ProfileRecord>;
}
