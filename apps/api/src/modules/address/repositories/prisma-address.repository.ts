import { Injectable } from '@nestjs/common';
import type { Address, Prisma } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import { AddressRepository } from './address.repository';

@Injectable()
export class PrismaAddressRepository extends AddressRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findAllByUser(userId: number): Promise<Address[]> {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    });
  }

  findByIdForUser(id: number, userId: number): Promise<Address | null> {
    return this.prisma.address.findFirst({ where: { id, userId } });
  }

  async create(userId: number, data: Prisma.AddressUncheckedCreateInput): Promise<Address> {
    return this.prisma.$transaction(async (tx) => {
      if (data.isDefault === true) {
        await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
      }
      return tx.address.create({ data });
    });
  }

  update(id: number, userId: number, data: Prisma.AddressUpdateInput): Promise<Address> {
    return this.prisma.address.update({ where: { id, userId }, data });
  }

  async delete(id: number, userId: number): Promise<void> {
    const result = await this.prisma.address.deleteMany({ where: { id, userId } });
    if (result.count === 0) throw new Error('ADDRESS_NOT_FOUND');
  }

  async setDefault(id: number, userId: number): Promise<Address> {
    return this.prisma.$transaction(async (tx) => {
      const address = await tx.address.findFirst({ where: { id, userId } });
      if (!address) throw new Error('ADDRESS_NOT_FOUND');

      await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
      return tx.address.update({ where: { id }, data: { isDefault: true } });
    });
  }
}
