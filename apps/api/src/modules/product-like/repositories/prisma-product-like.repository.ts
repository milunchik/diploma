import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import {
  ProductLikeItem,
  ProductLikeRepository,
} from './product-like.repository';

const publicProductWhere = {
  status: 'approved' as const,
  store: { isActive: true },
};

const productInclude = {
  store: { select: { id: true, name: true, slug: true } },
  categories: { include: { category: true } },
  images: { orderBy: { position: 'asc' as const } },
  variants: {
    where: { isActive: true },
    include: { inventory: true },
    orderBy: { id: 'asc' as const },
  },
} satisfies Prisma.ProductInclude;

@Injectable()
export class PrismaProductLikeRepository extends ProductLikeRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async existsAsPublicProduct(productId: number): Promise<boolean> {
    const product = await this.prisma.product.findFirst({
      where: { id: productId, ...publicProductWhere },
      select: { id: true },
    });
    return product !== null;
  }

  async like(userId: number, productId: number): Promise<void> {
    await this.prisma.productLike.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    });
  }

  async unlike(userId: number, productId: number): Promise<void> {
    await this.prisma.productLike.deleteMany({ where: { userId, productId } });
  }

  async findAll(
    userId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<ProductLikeItem>> {
    const where = {
      userId,
      product: publicProductWhere,
    } satisfies Prisma.ProductLikeWhereInput;

    const [likes, total] = await this.prisma.$transaction([
      this.prisma.productLike.findMany({
        where,
        include: { product: { include: productInclude } },
        orderBy: { createdAt: 'desc' },
        skip: pagination.offset,
        take: pagination.limit,
      }),
      this.prisma.productLike.count({ where }),
    ]);

    return {
      items: likes.map((like) => ({ product: like.product, likedAt: like.createdAt })),
      total,
      page: pagination.page,
      limit: pagination.limit,
    };
  }
}
