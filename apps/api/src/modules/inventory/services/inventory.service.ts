import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { PaginationParams } from '../../../shared/types';
import { AdjustInventoryReqDto } from '../dtos';
import { InventoryRepository } from '../repositories';

@Injectable()
export class InventoryService {
  constructor(private readonly inventoryRepository: InventoryRepository) {}

  async findForVariant(variantId: number, ownerId: number) {
    const inventory = await this.inventoryRepository.findByVariantForOwner(variantId, ownerId);
    if (!inventory) throw new NotFoundException('Inventory not found');
    return inventory;
  }

  async findHistory(variantId: number, ownerId: number, pagination: PaginationParams) {
    const inventory = await this.inventoryRepository.findByVariantForOwner(variantId, ownerId);
    if (!inventory) throw new NotFoundException('Inventory not found');
    return this.inventoryRepository.findHistoryForOwner(variantId, ownerId, pagination);
  }

  async adjust(variantId: number, ownerId: number, dto: AdjustInventoryReqDto) {
    if (dto.change === 0) throw new ConflictException('Inventory change cannot be zero');

    try {
      return await this.inventoryRepository.changeForOwner(
        variantId,
        ownerId,
        dto.change,
        dto.type,
      );
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'PRODUCT_VARIANT_NOT_FOUND') {
          throw new NotFoundException('Product variant not found');
        }
        if (error.message === 'INSUFFICIENT_INVENTORY') {
          throw new ConflictException('Inventory quantity cannot become negative');
        }
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new NotFoundException('Product variant not found');
      }
      throw error;
    }
  }
}
