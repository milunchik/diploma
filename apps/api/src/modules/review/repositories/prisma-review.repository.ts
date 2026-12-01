import { Injectable } from '@nestjs/common';
import { Prisma, ReviewStatus } from '@prisma/client';
import type { ReviewReply } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import {
  ReviewQuery,
  ReviewRecord,
  ReviewRepository,
} from './review.repository';

const reviewInclude = {
  user: { select: { id: true, name: true } },
  product: { include: { store: { select: { id: true, name: true, ownerId: true } } } },
  reply: { include: { author: { select: { id: true, name: true } } } },
} satisfies Prisma.ReviewInclude;

@Injectable()
export class PrismaReviewRepository extends ReviewRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async create(
    userId: number,
    data: { orderItemId: number; rating: number; text: string; isAnonymous: boolean },
  ): Promise<ReviewRecord> {
    return this.prisma.$transaction(async (tx) => {
      const orderItem = await tx.orderItem.findFirst({
        where: {
          id: data.orderItemId,
          sellerOrder: { order: { buyerId: userId }, status: 'completed' },
        },
        select: { id: true, variant: { select: { productId: true } } },
      });
      if (!orderItem) throw new Error('REVIEW_NOT_ELIGIBLE');

      const existing = await tx.review.findUnique({ where: { orderItemId: data.orderItemId } });
      if (existing) throw new Error('REVIEW_ALREADY_EXISTS');

      return tx.review.create({
        data: {
          userId,
          productId: orderItem.variant.productId,
          orderItemId: data.orderItemId,
          rating: data.rating,
          text: data.text,
          isAnonymous: data.isAnonymous,
        },
        include: reviewInclude,
      });
    });
  }

  async findAllByUser(userId: number, pagination: PaginationParams): Promise<Paginated<ReviewRecord>> {
    const where = { userId } satisfies Prisma.ReviewWhereInput;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        include: reviewInclude,
        orderBy: { createdAt: 'desc' },
        skip: pagination.offset,
        take: pagination.limit,
      }),
      this.prisma.review.count({ where }),
    ]);
    return { items, total, page: pagination.page, limit: pagination.limit };
  }

  findByIdForUser(id: number, userId: number): Promise<ReviewRecord | null> {
    return this.prisma.review.findFirst({ where: { id, userId }, include: reviewInclude });
  }

  updateForUser(id: number, userId: number, data: Prisma.ReviewUpdateInput): Promise<ReviewRecord> {
    return this.prisma.review.update({
      where: { id, userId },
      data,
      include: reviewInclude,
    });
  }

  async deleteForUser(id: number, userId: number): Promise<void> {
    const result = await this.prisma.review.deleteMany({ where: { id, userId } });
    if (result.count === 0) throw new Error('REVIEW_NOT_FOUND');
  }

  async findApprovedByProduct(
    productId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<ReviewRecord>> {
    const where = { productId, status: ReviewStatus.approved } satisfies Prisma.ReviewWhereInput;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        include: reviewInclude,
        orderBy: { createdAt: 'desc' },
        skip: pagination.offset,
        take: pagination.limit,
      }),
      this.prisma.review.count({ where }),
    ]);
    return { items, total, page: pagination.page, limit: pagination.limit };
  }

  async createReply(reviewId: number, ownerId: number, text: string): Promise<ReviewReply> {
    return this.prisma.$transaction(async (tx) => {
      const review = await tx.review.findFirst({
        where: { id: reviewId, product: { store: { ownerId } } },
        select: { id: true },
      });
      if (!review) throw new Error('REVIEW_NOT_FOUND');
      const existing = await tx.reviewReply.findUnique({ where: { reviewId } });
      if (existing) throw new Error('REPLY_ALREADY_EXISTS');
      return tx.reviewReply.create({ data: { reviewId, authorId: ownerId, text } });
    });
  }

  async updateReply(reviewId: number, ownerId: number, text: string): Promise<ReviewReply> {
    const reply = await this.prisma.reviewReply.findFirst({
      where: { reviewId, authorId: ownerId, review: { product: { store: { ownerId } } } },
    });
    if (!reply) throw new Error('REPLY_NOT_FOUND');
    return this.prisma.reviewReply.update({ where: { id: reply.id }, data: { text } });
  }

  async deleteReply(reviewId: number, ownerId: number): Promise<void> {
    const result = await this.prisma.reviewReply.deleteMany({
      where: { reviewId, authorId: ownerId, review: { product: { store: { ownerId } } } },
    });
    if (result.count === 0) throw new Error('REPLY_NOT_FOUND');
  }

  async findAllForAdmin(query: ReviewQuery): Promise<Paginated<ReviewRecord>> {
    const where = query.status ? { status: query.status } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        include: reviewInclude,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
      }),
      this.prisma.review.count({ where }),
    ]);
    return { items, total, page: query.page, limit: query.limit };
  }

  updateStatus(id: number, status: ReviewStatus, moderationReason?: string): Promise<ReviewRecord> {
    return this.prisma.review.update({
      where: { id },
      data: { status, moderationReason },
      include: reviewInclude,
    });
  }
}
