import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CreateProductVariantReqDto, UpdateProductVariantReqDto } from '../dtos';
import { ProductVariantRepository } from '../repositories';
import { InventoryService } from '../../inventory';

@Injectable()
export class ProductVariantService {
  constructor(
    private readonly productVariantRepository: ProductVariantRepository,
    private readonly inventoryService: InventoryService,
  ) {}

  findMine(productId: number, ownerId: number) {
    return this.productVariantRepository.findAllForOwner(productId, ownerId);
  }

  async findOne(id: number, ownerId: number) {
    const variant = await this.productVariantRepository.findByIdForOwner(id, ownerId);
    if (!variant) throw new NotFoundException('Product variant not found');
    return variant;
  }

  async create(productId: number, ownerId: number, dto: CreateProductVariantReqDto) {
    try {
      return await this.productVariantRepository.createForOwner(productId, ownerId, {
        sku: dto.sku.trim(),
        options: dto.options,
        price: dto.price,
        currency: dto.currency?.trim().toUpperCase(),
        isDefault: dto.isDefault,
        isActive: dto.isActive,
        stock: dto.stock,
      });
    } catch (error) {
      this.handlePersistenceError(error);
      throw error;
    }
  }

  async update(id: number, ownerId: number, dto: UpdateProductVariantReqDto) {
    await this.findOne(id, ownerId);
    try {
      await this.findOne(id, ownerId);
      const currentInventory = await this.inventoryService.findForVariant(id, ownerId);
      const { stock, ...variantData } = {
        ...(dto.sku === undefined ? {} : { sku: dto.sku.trim() }),
        ...(dto.options === undefined ? {} : { options: dto.options }),
        ...(dto.price === undefined ? {} : { price: dto.price }),
        ...(dto.currency === undefined ? {} : { currency: dto.currency.trim().toUpperCase() }),
        ...(dto.isDefault === undefined ? {} : { isDefault: dto.isDefault }),
        ...(dto.isActive === undefined ? {} : { isActive: dto.isActive }),
        ...(dto.stock === undefined ? {} : { stock: dto.stock }),
      };
      await this.productVariantRepository.updateForOwner(id, ownerId, variantData);

      if (stock !== undefined) {
        const currentQuantity = currentInventory.quantity;
        const change = stock - currentQuantity;
        if (change !== 0) {
          await this.inventoryService.adjust(id, ownerId, {
            change,
            type: change > 0 ? 'restock' : 'adjustment',
          });
        }
      }

      return this.findOne(id, ownerId);
    } catch (error) {
      this.handlePersistenceError(error);
      throw error;
    }
  }

  async delete(id: number, ownerId: number): Promise<void> {
    await this.findOne(id, ownerId);
    try {
      await this.productVariantRepository.deleteForOwner(id, ownerId);
    } catch (error) {
      this.handlePersistenceError(error);
      throw error;
    }
  }

  private handlePersistenceError(error: unknown): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new ConflictException('Variant SKU is already in use');
      if (error.code === 'P2025') throw new NotFoundException('Product variant not found');
    }

    if (error instanceof Error) {
      if (error.message === 'PRODUCT_NOT_FOUND' || error.message === 'PRODUCT_VARIANT_NOT_FOUND') {
        throw new NotFoundException(error.message === 'PRODUCT_NOT_FOUND' ? 'Product not found' : 'Product variant not found');
      }
      if (error.message === 'LAST_PRODUCT_VARIANT') {
        throw new ConflictException('A product must have at least one variant');
      }
      if (error.message === 'PRODUCT_VARIANT_REFERENCED') {
        throw new ConflictException('Referenced variants cannot be deleted; deactivate the variant instead');
      }
      if (error.message === 'DEFAULT_PRODUCT_VARIANT') {
        throw new ConflictException('Set another default variant before deleting this variant');
      }
    }
  }
}
