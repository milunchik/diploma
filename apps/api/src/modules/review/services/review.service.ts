import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ReviewStatus } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import {
  CreateReviewReqDto,
  ReviewQueryDto,
  ReviewReplyReqDto,
  UpdateReviewReqDto,
  UpdateReviewStatusReqDto,
} from '../dtos';
import { ReviewRepository } from '../repositories';

@Injectable()
export class ReviewService {
  constructor(private readonly reviewRepository: ReviewRepository) {}

  async create(userId: number, dto: CreateReviewReqDto) {
    try {
      return await this.reviewRepository.create(userId, {
        orderItemId: dto.orderItemId,
        rating: dto.rating,
        text: dto.text.trim(),
        isAnonymous: dto.isAnonymous ?? false,
      });
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  findMine(userId: number, query: ReviewQueryDto) {
    return this.reviewRepository.findAllByUser(userId, buildPagination(query.page, query.limit));
  }

  async findOne(userId: number, id: number) {
    const review = await this.reviewRepository.findByIdForUser(id, userId);
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  async update(userId: number, id: number, dto: UpdateReviewReqDto) {
    const review = await this.findOne(userId, id);
    if (review.status !== ReviewStatus.pending) {
      throw new ConflictException('Only pending reviews can be updated');
    }
    try {
      return await this.reviewRepository.updateForUser(id, userId, {
        ...(dto.rating === undefined ? {} : { rating: dto.rating }),
        ...(dto.text === undefined ? {} : { text: dto.text.trim() }),
        ...(dto.isAnonymous === undefined ? {} : { isAnonymous: dto.isAnonymous }),
      });
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async delete(userId: number, id: number): Promise<void> {
    const review = await this.findOne(userId, id);
    if (review.status !== ReviewStatus.pending) {
      throw new ConflictException('Only pending reviews can be deleted');
    }
    try {
      await this.reviewRepository.deleteForUser(id, userId);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  findForProduct(productId: number, query: ReviewQueryDto) {
    return this.reviewRepository.findApprovedByProduct(
      productId,
      buildPagination(query.page, query.limit),
    );
  }

  async createReply(ownerId: number, id: number, dto: ReviewReplyReqDto) {
    try {
      return await this.reviewRepository.createReply(id, ownerId, dto.text.trim());
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async updateReply(ownerId: number, id: number, dto: ReviewReplyReqDto) {
    try {
      return await this.reviewRepository.updateReply(id, ownerId, dto.text.trim());
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async deleteReply(ownerId: number, id: number): Promise<void> {
    try {
      await this.reviewRepository.deleteReply(id, ownerId);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  findForAdmin(query: ReviewQueryDto) {
    return this.reviewRepository.findAllForAdmin({
      ...buildPagination(query.page, query.limit),
      status: query.status,
    });
  }

  updateStatus(id: number, dto: UpdateReviewStatusReqDto) {
    return this.reviewRepository.updateStatus(id, dto.status, dto.moderationReason?.trim());
  }

  private handleError(error: unknown): void {
    if (!(error instanceof Error)) return;
    if (error.message === 'REVIEW_NOT_ELIGIBLE') {
      throw new ConflictException('Review requires a completed order item owned by the buyer');
    }
    if (error.message === 'REVIEW_ALREADY_EXISTS') {
      throw new ConflictException('This order item has already been reviewed');
    }
    if (error.message === 'REVIEW_NOT_FOUND') throw new NotFoundException('Review not found');
    if (error.message === 'REPLY_ALREADY_EXISTS') throw new ConflictException('Review already has a reply');
    if (error.message === 'REPLY_NOT_FOUND') throw new NotFoundException('Review reply not found');
  }
}
