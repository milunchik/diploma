import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CreateStoreReqDto, UpdateStoreReqDto } from '../dtos';
import { StoreRepository } from '../repositories';

@Injectable()
export class StoreService {
  constructor(private readonly storeRepository: StoreRepository) {}

  async create(ownerId: number, dto: CreateStoreReqDto) {
    const existing = await this.storeRepository.findByOwnerId(ownerId);
    if (existing) throw new ConflictException('Seller already has a store');

    try {
      return await this.storeRepository.create({
        ownerId,
        name: dto.name.trim(),
        slug: dto.slug.trim().toLowerCase(),
        description: dto.description?.trim(),
        logoUrl: dto.logoUrl,
        isActive: dto.isActive,
        settings: dto.settings,
      });
    } catch (error) {
      this.throwConflictForUniqueConstraint(error);
      throw error;
    }
  }

  async findMine(ownerId: number) {
    const store = await this.storeRepository.findByOwnerId(ownerId);
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async update(ownerId: number, dto: UpdateStoreReqDto) {
    await this.findMine(ownerId);

    try {
      return await this.storeRepository.updateByOwnerId(ownerId, {
        ...(dto.name === undefined ? {} : { name: dto.name.trim() }),
        ...(dto.slug === undefined ? {} : { slug: dto.slug.trim().toLowerCase() }),
        ...(dto.description === undefined ? {} : { description: dto.description.trim() }),
        ...(dto.logoUrl === undefined ? {} : { logoUrl: dto.logoUrl }),
        ...(dto.isActive === undefined ? {} : { isActive: dto.isActive }),
        ...(dto.settings === undefined ? {} : { settings: dto.settings }),
      });
    } catch (error) {
      this.throwConflictForUniqueConstraint(error);
      throw error;
    }
  }

  async delete(ownerId: number): Promise<void> {
    await this.findMine(ownerId);
    await this.storeRepository.deleteByOwnerId(ownerId);
  }

  private throwConflictForUniqueConstraint(error: unknown): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ConflictException('Store slug is already in use');
    }
  }
}
