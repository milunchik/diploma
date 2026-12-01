import { Injectable } from '@nestjs/common';
import type { Store } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import {
  CreateStoreData,
  StoreRepository,
  UpdateStoreData,
} from './store.repository';

@Injectable()
export class PrismaStoreRepository extends StoreRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findByOwnerId(ownerId: number): Promise<Store | null> {
    return this.prisma.store.findUnique({ where: { ownerId } });
  }

  create(data: CreateStoreData): Promise<Store> {
    return this.prisma.store.create({ data });
  }

  updateByOwnerId(ownerId: number, data: UpdateStoreData): Promise<Store> {
    return this.prisma.store.update({ where: { ownerId }, data });
  }

  async deleteByOwnerId(ownerId: number): Promise<void> {
    await this.prisma.store.delete({ where: { ownerId } });
  }
}
