import type { Prisma } from '@prisma/client';

export type CartView = Prisma.CartGetPayload<{
  include: {
    items: {
      include: {
        variant: {
          include: {
            inventory: true;
            product: { include: { store: true } };
          };
        };
      };
    };
  };
}>;

export abstract class CartRepository {
  abstract findOrCreateActive(userId: number): Promise<CartView>;
  abstract findDefaultVariantId(productId: number): Promise<number | null>;
  abstract addItem(userId: number, variantId: number, quantity: number): Promise<CartView>;
  abstract updateItem(userId: number, itemId: number, quantity: number): Promise<CartView>;
  abstract removeItem(userId: number, itemId: number): Promise<CartView>;
  abstract clear(userId: number): Promise<CartView>;
}
