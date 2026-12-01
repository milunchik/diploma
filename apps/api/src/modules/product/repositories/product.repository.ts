import type { Prisma, Product } from '@prisma/client';

export type CreateProductData = {
  title: string;
  slug: string;
  description: string;
  characteristics?: Prisma.InputJsonValue;
  categoryIds?: number[];
  images?: Array<{ url: string; altText?: string; position?: number }>;
  variants: Array<{
    sku: string;
    options?: Prisma.InputJsonValue;
    price: number;
    currency?: string;
    isDefault?: boolean;
    isActive?: boolean;
    stock?: number;
  }>;
};

export type UpdateProductData = {
  title?: string;
  slug?: string;
  description?: string;
  characteristics?: Prisma.InputJsonValue;
  categoryIds?: number[];
  images?: Array<{ url: string; altText?: string; position?: number }>;
  variants?: Array<{
    id?: number;
    sku?: string;
    options?: Prisma.InputJsonValue;
    price?: number;
    currency?: string;
    isDefault?: boolean;
    isActive?: boolean;
    stock?: number;
  }>;
};

export abstract class ProductRepository {
  abstract findAllByOwner(ownerId: number): Promise<Product[]>;
  abstract findByIdForOwner(id: number, ownerId: number): Promise<Product | null>;
  abstract create(ownerId: number, data: CreateProductData): Promise<Product>;
  abstract update(id: number, ownerId: number, data: UpdateProductData): Promise<Product>;
  abstract delete(id: number, ownerId: number): Promise<void>;
}
