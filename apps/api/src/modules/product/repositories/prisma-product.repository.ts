import { Injectable } from '@nestjs/common';
import type { Prisma, Product } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import {
  CreateProductData,
  ProductRepository,
  UpdateProductData,
} from './product.repository';

const productInclude = {
  categories: { include: { category: true } },
  images: { orderBy: { position: 'asc' as const } },
  variants: { include: { inventory: true }, orderBy: { id: 'asc' as const } },
} satisfies Prisma.ProductInclude;

@Injectable()
export class PrismaProductRepository extends ProductRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findAllByOwner(ownerId: number): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: { store: { ownerId } },
      include: productInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  findByIdForOwner(id: number, ownerId: number): Promise<Product | null> {
    return this.prisma.product.findFirst({
      where: { id, store: { ownerId } },
      include: productInclude,
    });
  }

  async create(ownerId: number, data: CreateProductData): Promise<Product> {
    return this.prisma.product.create({
      data: {
        store: { connect: { ownerId } },
        title: data.title,
        slug: data.slug,
        description: data.description,
        status: 'pending',
        characteristics: data.characteristics,
        categories: data.categoryIds
          ? {
              create: data.categoryIds.map((categoryId) => ({
                category: { connect: { id: categoryId } },
              })),
            }
          : undefined,
        images: data.images
          ? { create: data.images }
          : undefined,
        variants: {
          create: data.variants.map((variant) => ({
            sku: variant.sku,
            options: variant.options,
            price: variant.price,
            currency: variant.currency,
            isDefault: variant.isDefault,
            isActive: variant.isActive,
            inventory: { create: { quantity: variant.stock ?? 0 } },
          })),
        },
      },
      include: productInclude,
    });
  }

  async update(id: number, ownerId: number, data: UpdateProductData): Promise<Product> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.product.findFirst({
        where: { id, store: { ownerId } },
        select: { id: true },
      });

      if (!existing) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      if (data.categoryIds !== undefined) {
        await tx.productCategory.deleteMany({ where: { productId: id } });
        if (data.categoryIds.length > 0) {
          await tx.productCategory.createMany({
            data: data.categoryIds.map((categoryId) => ({ productId: id, categoryId })),
          });
        }
      }

      if (data.images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (data.images.length > 0) {
          await tx.productImage.createMany({
            data: data.images.map((image) => ({ productId: id, ...image })),
          });
        }
      }

      for (const variant of data.variants ?? []) {
        if (variant.id === undefined) {
          await tx.productVariant.create({
            data: {
              productId: id,
              sku: variant.sku ?? '',
              options: variant.options,
              price: variant.price ?? 0,
              currency: variant.currency,
              isDefault: variant.isDefault,
              isActive: variant.isActive,
              inventory: { create: { quantity: variant.stock ?? 0 } },
            },
          });
          continue;
        }

        const updated = await tx.productVariant.updateMany({
          where: { id: variant.id, productId: id },
          data: {
            ...(variant.sku === undefined ? {} : { sku: variant.sku }),
            ...(variant.options === undefined ? {} : { options: variant.options }),
            ...(variant.price === undefined ? {} : { price: variant.price }),
            ...(variant.currency === undefined ? {} : { currency: variant.currency }),
            ...(variant.isDefault === undefined ? {} : { isDefault: variant.isDefault }),
            ...(variant.isActive === undefined ? {} : { isActive: variant.isActive }),
          },
        });

        if (updated.count === 0) {
          throw new Error('PRODUCT_VARIANT_NOT_FOUND');
        }

        if (variant.stock !== undefined) {
          await tx.inventory.upsert({
            where: { variantId: variant.id },
            create: { variantId: variant.id, quantity: variant.stock },
            update: { quantity: variant.stock },
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          ...(data.title === undefined ? {} : { title: data.title }),
          ...(data.slug === undefined ? {} : { slug: data.slug }),
          ...(data.description === undefined ? {} : { description: data.description }),
          ...(data.characteristics === undefined ? {} : { characteristics: data.characteristics }),
        },
        include: productInclude,
      });
    });
  }

  async delete(id: number, ownerId: number): Promise<void> {
    const result = await this.prisma.product.deleteMany({
      where: { id, store: { ownerId } },
    });

    if (result.count === 0) {
      throw new Error('PRODUCT_NOT_FOUND');
    }
  }
}
