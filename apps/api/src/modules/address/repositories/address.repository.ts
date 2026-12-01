import type { Address, Prisma } from '@prisma/client';

export abstract class AddressRepository {
  abstract findAllByUser(userId: number): Promise<Address[]>;
  abstract findByIdForUser(id: number, userId: number): Promise<Address | null>;
  abstract create(userId: number, data: Prisma.AddressUncheckedCreateInput): Promise<Address>;
  abstract update(
    id: number,
    userId: number,
    data: Prisma.AddressUpdateInput,
  ): Promise<Address>;
  abstract delete(id: number, userId: number): Promise<void>;
  abstract setDefault(id: number, userId: number): Promise<Address>;
}
