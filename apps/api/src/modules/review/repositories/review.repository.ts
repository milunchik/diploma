import type { Prisma, ReviewReply, ReviewStatus } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';

export type ReviewQuery = PaginationParams & { status?: ReviewStatus };

export type ReviewRecord = Prisma.ReviewGetPayload<{
  include: {
    user: { select: { id: true; name: true } };
    product: { include: { store: { select: { id: true; name: true; ownerId: true } } } };
    reply: { include: { author: { select: { id: true; name: true } } } };
  };
}>;

export abstract class ReviewRepository {
  abstract create(
    userId: number,
    data: { orderItemId: number; rating: number; text: string; isAnonymous: boolean },
  ): Promise<ReviewRecord>;
  abstract findAllByUser(userId: number, pagination: PaginationParams): Promise<Paginated<ReviewRecord>>;
  abstract findByIdForUser(id: number, userId: number): Promise<ReviewRecord | null>;
  abstract updateForUser(
    id: number,
    userId: number,
    data: Prisma.ReviewUpdateInput,
  ): Promise<ReviewRecord>;
  abstract deleteForUser(id: number, userId: number): Promise<void>;
  abstract findApprovedByProduct(
    productId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<ReviewRecord>>;
  abstract createReply(reviewId: number, ownerId: number, text: string): Promise<ReviewReply>;
  abstract updateReply(reviewId: number, ownerId: number, text: string): Promise<ReviewReply>;
  abstract deleteReply(reviewId: number, ownerId: number): Promise<void>;
  abstract findAllForAdmin(query: ReviewQuery): Promise<Paginated<ReviewRecord>>;
  abstract updateStatus(
    id: number,
    status: ReviewStatus,
    moderationReason?: string,
  ): Promise<ReviewRecord>;
}
