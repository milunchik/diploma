import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { ProductVariant } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import {
  ProductVariantData,
  ProductVariantRepository,
} from './product-variant.repository';

const variantInclude = { inventory: true } satisfies Prisma.ProductVariantInclude;

@Injectable()
export class PrismaProductVariantRepository extends ProductVariantRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findAllForOwner(productId: number, ownerId: number): Promise<ProductVariant[]> {
    return this.prisma.productVariant.findMany({
      where: { productId, product: { store: { ownerId } } },
      include: variantInclude,
      orderBy: { id: 'asc' },
    });
  }

  findByIdForOwner(id: number, ownerId: number): Promise<ProductVariant | null> {
    return this.prisma.productVariant.findFirst({
      where: { id, product: { store: { ownerId } } },
      include: variantInclude,
    });
  }

  async createForOwner(
    productId: number,
    ownerId: number,
    data: ProductVariantData,
  ): Promise<ProductVariant> {
    return this.prisma.$transaction(async (tx) => {
      await this.assertProductOwner(tx, productId, ownerId);

      if (data.isDefault === true) {
        await tx.productVariant.updateMany({
          where: { productId },
          data: { isDefault: false },
        });
      }

      const variant = await tx.productVariant.create({
        data: {
          productId,
          sku: data.sku ?? '',
          options: data.options,
          price: data.price ?? 0,
          currency: data.currency,
          isDefault: data.isDefault,
          isActive: data.isActive,
          inventory: { create: { quantity: data.stock ?? 0 } },
        },
        include: variantInclude,
      });

      await tx.inventoryHistory.create({
        data: {
          variantId: variant.id,
          change: data.stock ?? 0,
          quantityAfter: data.stock ?? 0,
          type: 'initial',
        },
      });

      return variant;
    });
  }

  async updateForOwner(
    id: number,
    ownerId: number,
    data: ProductVariantData,
  ): Promise<ProductVariant> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.productVariant.findFirst({
        where: { id, product: { store: { ownerId } } },
        include: { inventory: true },
      });

      if (!existing) throw new Error('PRODUCT_VARIANT_NOT_FOUND');

      if (data.isDefault === true) {
        await tx.productVariant.updateMany({
          where: { productId: existing.productId, id: { not: id } },
          data: { isDefault: false },
        });
      }

      const variant = await tx.productVariant.update({
        where: { id },
        data: {
          ...(data.sku === undefined ? {} : { sku: data.sku }),
          ...(data.options === undefined ? {} : { options: data.options }),
          ...(data.price === undefined ? {} : { price: data.price }),
          ...(data.currency === undefined ? {} : { currency: data.currency }),
          ...(data.isDefault === undefined ? {} : { isDefault: data.isDefault }),
          ...(data.isActive === undefined ? {} : { isActive: data.isActive }),
        },
        include: variantInclude,
      });

      return variant;
    });
  }

  async deleteForOwner(id: number, ownerId: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.productVariant.findFirst({
        where: { id, product: { store: { ownerId } } },
        select: { id: true, productId: true, isDefault: true },
      });

      if (!existing) throw new Error('PRODUCT_VARIANT_NOT_FOUND');

      const [variantCount, references] = await Promise.all([
        tx.productVariant.count({ where: { productId: existing.productId } }),
        tx.productVariant.findFirst({
          where: { id },
          select: { _count: { select: { cartItems: true, orderItems: true } } },
        }),
      ]);

      if (variantCount <= 1) throw new Error('LAST_PRODUCT_VARIANT');
      if (references && (references._count.cartItems > 0 || references._count.orderItems > 0)) {
        throw new Error('PRODUCT_VARIANT_REFERENCED');
      }
      if (existing.isDefault) throw new Error('DEFAULT_PRODUCT_VARIANT');

      await tx.productVariant.delete({ where: { id } });
    });
  }

  private async assertProductOwner(
    tx: Prisma.TransactionClient,
    productId: number,
    ownerId: number,
  ): Promise<void> {
    const product = await tx.product.findFirst({
      where: { id: productId, store: { ownerId } },
      select: { id: true },
    });
    if (!product) throw new Error('PRODUCT_NOT_FOUND');
  }
}
