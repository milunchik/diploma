import { Injectable, NotFoundException } from '@nestjs/common';
import type { PaginationParams } from '../../../shared/types';
import { ProductLikeRepository } from '../repositories';

@Injectable()
export class ProductLikeService {
  constructor(private readonly productLikeRepository: ProductLikeRepository) {}

  async like(userId: number, productId: number): Promise<{ liked: true }> {
    const isPublicProduct = await this.productLikeRepository.existsAsPublicProduct(productId);
    if (!isPublicProduct) throw new NotFoundException('Product not found');

    await this.productLikeRepository.like(userId, productId);
    return { liked: true };
  }

  async unlike(userId: number, productId: number): Promise<{ liked: false }> {
    await this.productLikeRepository.unlike(userId, productId);
    return { liked: false };
  }

  findMine(userId: number, pagination: PaginationParams) {
    return this.productLikeRepository.findAll(userId, pagination);
  }
}
