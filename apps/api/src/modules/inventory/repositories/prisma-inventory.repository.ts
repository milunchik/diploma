import { Injectable } from '@nestjs/common';
import { InventoryChangeType, Prisma } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import type { PaginationParams, Paginated } from '../../../shared/types';
import {
  InventoryHistoryRecord,
  InventoryRepository,
  InventoryWithVariant,
} from './inventory.repository';

const inventoryInclude = {
  variant: {
    select: {
      id: true,
      sku: true,
      productId: true,
      product: { select: { id: true, title: true, storeId: true } },
    },
  },
} satisfies Prisma.InventoryInclude;

@Injectable()
export class PrismaInventoryRepository extends InventoryRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findByVariantForOwner(
    variantId: number,
    ownerId: number,
  ): Promise<InventoryWithVariant | null> {
    return this.prisma.inventory.findFirst({
      where: { variantId, variant: { product: { store: { ownerId } } } },
      include: inventoryInclude,
    });
  }

  async findHistoryForOwner(
    variantId: number,
    ownerId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<InventoryHistoryRecord>> {
    const where: Prisma.InventoryHistoryWhereInput = {
      variantId,
      inventory: { variant: { product: { store: { ownerId } } } },
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.inventoryHistory.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: pagination.offset,
        take: pagination.limit,
      }),
      this.prisma.inventoryHistory.count({ where }),
    ]);

    return { items, total, page: pagination.page, limit: pagination.limit };
  }

  async changeForOwner(
    variantId: number,
    ownerId: number,
    change: number,
    type: InventoryChangeType,
  ): Promise<InventoryWithVariant> {
    return this.prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findFirst({
        where: { id: variantId, product: { store: { ownerId } } },
        select: { id: true },
      });
      if (!variant) throw new Error('PRODUCT_VARIANT_NOT_FOUND');

      const inventory = await tx.inventory.findUnique({ where: { variantId } });
      const currentQuantity = inventory?.quantity ?? 0;
      const nextQuantity = currentQuantity + change;
      if (nextQuantity < 0) throw new Error('INSUFFICIENT_INVENTORY');

      await tx.inventory.upsert({
        where: { variantId },
        create: { variantId, quantity: nextQuantity },
        update: { quantity: nextQuantity },
      });
      await tx.inventoryHistory.create({
        data: {
          variantId,
          change,
          quantityAfter: nextQuantity,
          type,
        },
      });

      return tx.inventory.findUniqueOrThrow({
        where: { variantId },
        include: inventoryInclude,
      });
    });
  }
}
