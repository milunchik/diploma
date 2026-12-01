import type { Prisma, Store } from '@prisma/client';

export type CreateStoreData = Prisma.StoreUncheckedCreateInput;
export type UpdateStoreData = Prisma.StoreUpdateInput;

export abstract class StoreRepository {
  abstract findByOwnerId(ownerId: number): Promise<Store | null>;
  abstract create(data: CreateStoreData): Promise<Store>;
  abstract updateByOwnerId(ownerId: number, data: UpdateStoreData): Promise<Store>;
  abstract deleteByOwnerId(ownerId: number): Promise<void>;
}
