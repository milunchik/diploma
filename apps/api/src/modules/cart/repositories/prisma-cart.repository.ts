import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import { CartRepository, CartView } from './cart.repository';

const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          inventory: true,
          product: { include: { store: true } },
        },
      },
    },
    orderBy: { createdAt: 'asc' as const },
  },
} satisfies Prisma.CartInclude;

const publicVariantWhere = {
  isActive: true,
  product: { status: 'approved' as const, store: { isActive: true } },
};

@Injectable()
export class PrismaCartRepository extends CartRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findOrCreateActive(userId: number): Promise<CartView> {
    const existing = await this.prisma.cart.findFirst({
      where: { userId, status: 'active' },
      include: cartInclude,
    });
    if (existing) return existing;

    return this.prisma.cart.create({
      data: { userId, status: 'active' },
      include: cartInclude,
    });
  }

  async findDefaultVariantId(productId: number): Promise<number | null> {
    const variant = await this.prisma.productVariant.findFirst({
      where: { productId, ...publicVariantWhere },
      orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
      select: { id: true },
    });
    return variant?.id ?? null;
  }

  async addItem(userId: number, variantId: number, quantity: number): Promise<CartView> {
    return this.prisma.$transaction(async (tx) => {
      const cart = await this.findOrCreateActiveInTransaction(tx, userId);
      const variant = await tx.productVariant.findFirst({
        where: { id: variantId, ...publicVariantWhere },
        include: { inventory: true },
      });
      if (!variant) throw new Error('VARIANT_NOT_AVAILABLE');

      const existing = await tx.cartItem.findUnique({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
      });
      const nextQuantity = (existing?.quantity ?? 0) + quantity;
      if (nextQuantity > (variant.inventory?.quantity ?? 0)) {
        throw new Error('INSUFFICIENT_INVENTORY');
      }

      await tx.cartItem.upsert({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
        create: { cartId: cart.id, variantId, quantity },
        update: { quantity: nextQuantity },
      });

      return tx.cart.findUniqueOrThrow({ where: { id: cart.id }, include: cartInclude });
    });
  }

  async updateItem(userId: number, itemId: number, quantity: number): Promise<CartView> {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.cartItem.findFirst({
        where: { id: itemId, cart: { userId, status: 'active' } },
        include: { variant: { include: { inventory: true } } },
      });
      if (!item) throw new Error('CART_ITEM_NOT_FOUND');
      if (
        !item.variant.isActive ||
        !(await tx.product.findFirst({
          where: { id: item.variant.productId, ...publicVariantWhere.product },
          select: { id: true },
        }))
      ) {
        throw new Error('VARIANT_NOT_AVAILABLE');
      }
      if (quantity > (item.variant.inventory?.quantity ?? 0)) {
        throw new Error('INSUFFICIENT_INVENTORY');
      }

      await tx.cartItem.update({ where: { id: itemId }, data: { quantity } });
      return tx.cart.findUniqueOrThrow({ where: { id: item.cartId }, include: cartInclude });
    });
  }

  async removeItem(userId: number, itemId: number): Promise<CartView> {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.cartItem.findFirst({
        where: { id: itemId, cart: { userId, status: 'active' } },
        select: { id: true, cartId: true },
      });
      if (!item) throw new Error('CART_ITEM_NOT_FOUND');

      await tx.cartItem.delete({ where: { id: item.id } });
      return tx.cart.findUniqueOrThrow({ where: { id: item.cartId }, include: cartInclude });
    });
  }

  async clear(userId: number): Promise<CartView> {
    const cart = await this.findOrCreateActive(userId);
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return this.prisma.cart.findUniqueOrThrow({ where: { id: cart.id }, include: cartInclude });
  }

  private async findOrCreateActiveInTransaction(
    tx: Prisma.TransactionClient,
    userId: number,
  ) {
    const existing = await tx.cart.findFirst({ where: { userId, status: 'active' } });
    if (existing) return existing;
    return tx.cart.create({ data: { userId, status: 'active' } });
  }
}
