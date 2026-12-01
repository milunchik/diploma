import type { Prisma, ProductVariant } from '@prisma/client';

export type ProductVariantData = {
  sku?: string;
  options?: Prisma.InputJsonValue;
  price?: number;
  currency?: string;
  isDefault?: boolean;
  isActive?: boolean;
  stock?: number;
};

export abstract class ProductVariantRepository {
  abstract findAllForOwner(productId: number, ownerId: number): Promise<ProductVariant[]>;
  abstract findByIdForOwner(id: number, ownerId: number): Promise<ProductVariant | null>;
  abstract createForOwner(
    productId: number,
    ownerId: number,
    data: ProductVariantData,
  ): Promise<ProductVariant>;
  abstract updateForOwner(
    id: number,
    ownerId: number,
    data: ProductVariantData,
  ): Promise<ProductVariant>;
  abstract deleteForOwner(id: number, ownerId: number): Promise<void>;
}
