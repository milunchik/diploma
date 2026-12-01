import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AddCartItemReqDto, UpdateCartItemReqDto } from '../dtos';
import { CartRepository, CartView } from '../repositories';

@Injectable()
export class CartService {
  constructor(private readonly cartRepository: CartRepository) {}

  async findMine(userId: number) {
    return this.toResponse(await this.cartRepository.findOrCreateActive(userId));
  }

  async addItem(userId: number, dto: AddCartItemReqDto) {
    try {
      const variantId = dto.variantId ?? (dto.productId === undefined ? null : await this.cartRepository.findDefaultVariantId(dto.productId));
      if (variantId === null) throw new NotFoundException('Product variant is not available');
      return this.toResponse(
        await this.cartRepository.addItem(userId, variantId, dto.quantity),
      );
    } catch (error) {
      this.handleRepositoryError(error);
      throw error;
    }
  }

  async updateItem(userId: number, itemId: number, dto: UpdateCartItemReqDto) {
    try {
      return this.toResponse(
        await this.cartRepository.updateItem(userId, itemId, dto.quantity),
      );
    } catch (error) {
      this.handleRepositoryError(error);
      throw error;
    }
  }

  async removeItem(userId: number, itemId: number) {
    try {
      return this.toResponse(await this.cartRepository.removeItem(userId, itemId));
    } catch (error) {
      this.handleRepositoryError(error);
      throw error;
    }
  }

  async clear(userId: number) {
    return this.toResponse(await this.cartRepository.clear(userId));
  }

  private toResponse(cart: CartView) {
    const items = cart.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      variant: item.variant,
      lineTotal: Number(item.variant.price) * item.quantity,
    }));

    return {
      id: cart.id,
      status: cart.status,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: items.reduce((total, item) => total + item.lineTotal, 0),
    };
  }

  private handleRepositoryError(error: unknown): void {
    if (!(error instanceof Error)) return;
    if (error.message === 'VARIANT_NOT_AVAILABLE') {
      throw new NotFoundException('Product variant is not available');
    }
    if (error.message === 'INSUFFICIENT_INVENTORY') {
      throw new ConflictException('Requested quantity exceeds available inventory');
    }
    if (error.message === 'CART_ITEM_NOT_FOUND') {
      throw new NotFoundException('Cart item not found');
    }
  }
}
