import type { Prisma } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';

export type ProductLikeItem = {
  product: Prisma.ProductGetPayload<{
    include: {
      store: { select: { id: true; name: true; slug: true } };
      categories: { include: { category: true } };
      images: true;
      variants: { include: { inventory: true } };
    };
  }>;
  likedAt: Date;
};

export abstract class ProductLikeRepository {
  abstract existsAsPublicProduct(productId: number): Promise<boolean>;
  abstract like(userId: number, productId: number): Promise<void>;
  abstract unlike(userId: number, productId: number): Promise<void>;
  abstract findAll(
    userId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<ProductLikeItem>>;
}
