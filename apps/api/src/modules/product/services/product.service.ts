import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CreateProductReqDto, UpdateProductReqDto } from '../dtos';
import { ProductRepository } from '../repositories';

@Injectable()
export class ProductService {
  constructor(private readonly productRepository: ProductRepository) {}

  findMine(ownerId: number) {
    return this.productRepository.findAllByOwner(ownerId);
  }

  async findOne(ownerId: number, productId: number) {
    const product = await this.productRepository.findByIdForOwner(productId, ownerId);
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async create(ownerId: number, dto: CreateProductReqDto) {
    if (dto.variants.length === 0) {
      throw new ConflictException('At least one product variant is required');
    }

    try {
      return await this.productRepository.create(ownerId, this.toCreateData(dto));
    } catch (error) {
      this.handlePersistenceError(error);
      throw error;
    }
  }

  async update(ownerId: number, productId: number, dto: UpdateProductReqDto) {
    await this.findOne(ownerId, productId);

    try {
      return await this.productRepository.update(productId, ownerId, this.toUpdateData(dto));
    } catch (error) {
      this.handlePersistenceError(error);
      if (error instanceof Error && error.message.endsWith('_NOT_FOUND')) {
        throw new NotFoundException('Product or product variant not found');
      }
      throw error;
    }
  }

  async delete(ownerId: number, productId: number): Promise<void> {
    await this.findOne(ownerId, productId);
    await this.productRepository.delete(productId, ownerId);
  }

  private toCreateData(dto: CreateProductReqDto) {
    return {
      title: dto.title.trim(),
      slug: dto.slug.trim().toLowerCase(),
      description: dto.description.trim(),
      characteristics: dto.characteristics,
      categoryIds: dto.categoryIds,
      images: dto.images,
      variants: dto.variants.map((variant) => ({
        sku: variant.sku.trim(),
        options: variant.options,
        price: variant.price,
        currency: variant.currency?.trim().toUpperCase(),
        isDefault: variant.isDefault,
        isActive: variant.isActive,
        stock: variant.stock,
      })),
    };
  }

  private toUpdateData(dto: UpdateProductReqDto) {
    return {
      ...(dto.title === undefined ? {} : { title: dto.title.trim() }),
      ...(dto.slug === undefined ? {} : { slug: dto.slug.trim().toLowerCase() }),
      ...(dto.description === undefined ? {} : { description: dto.description.trim() }),
      ...(dto.characteristics === undefined ? {} : { characteristics: dto.characteristics }),
      ...(dto.categoryIds === undefined ? {} : { categoryIds: dto.categoryIds }),
      ...(dto.images === undefined ? {} : { images: dto.images }),
      ...(dto.variants === undefined
        ? {}
        : {
            variants: dto.variants.map((variant) => ({
              id: variant.id,
              sku: variant.sku?.trim(),
              options: variant.options,
              price: variant.price,
              currency: variant.currency?.trim().toUpperCase(),
              isDefault: variant.isDefault,
              isActive: variant.isActive,
              stock: variant.stock,
            })),
          }),
    };
  }

  private handlePersistenceError(error: unknown): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new ConflictException('Product slug or SKU is already in use');
      if (error.code === 'P2025') throw new NotFoundException('Related product data was not found');
    }
  }
}
