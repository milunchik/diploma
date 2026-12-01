import { Injectable } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import type { Order, SellerOrder } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';
import { PrismaService } from '../../../infrastructure/database/prisma/prisma.service';
import { CheckoutData, OrderRepository } from './order.repository';

const orderInclude = {
  sellerOrders: {
    include: {
      store: { select: { id: true, name: true, slug: true } },
      items: { orderBy: { id: 'asc' as const } },
      statusHistory: { orderBy: { createdAt: 'asc' as const } },
    },
    orderBy: { id: 'asc' as const },
  },
} satisfies Prisma.OrderInclude;

const sellerOrderInclude = {
  order: { select: { id: true, buyerId: true, checkoutKey: true, createdAt: true } },
  store: { select: { id: true, name: true, slug: true } },
  items: { orderBy: { id: 'asc' as const } },
  statusHistory: { orderBy: { createdAt: 'asc' as const } },
} satisfies Prisma.SellerOrderInclude;

@Injectable()
export class PrismaOrderRepository extends OrderRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async checkout(userId: number, data: CheckoutData) {
    const existing = await this.prisma.order.findUnique({
      where: { buyerId_checkoutKey: { buyerId: userId, checkoutKey: data.checkoutKey } },
      include: orderInclude,
    });
    if (existing) return existing;

    return this.prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findFirst({
        where: { userId, status: 'active' },
        include: {
          items: {
            include: {
              variant: {
                include: { inventory: true, product: { include: { store: true } } },
              },
            },
          },
        },
      });
      if (!cart || cart.items.length === 0) throw new Error('CART_EMPTY');

      const address = data.addressId
        ? await tx.address.findFirst({ where: { id: data.addressId, userId } })
        : null;
      if (data.deliveryMethod === 'courier' && !address) throw new Error('ADDRESS_NOT_FOUND');
      if (data.deliveryMethod === 'pickup' && !data.pickupDetails) {
        throw new Error('PICKUP_DETAILS_REQUIRED');
      }

      const groups = new Map<number, typeof cart.items>();
      for (const item of cart.items) {
        const { variant } = item;
        if (
          !variant.isActive ||
          variant.product.status !== 'approved' ||
          !variant.product.store.isActive
        ) {
          throw new Error('ITEM_NOT_AVAILABLE');
        }
        if (!variant.inventory || item.quantity > variant.inventory.quantity) {
          throw new Error('INSUFFICIENT_INVENTORY');
        }
        const group = groups.get(variant.product.storeId) ?? [];
        group.push(item);
        groups.set(variant.product.storeId, group);
      }

      const totalAmount = cart.items.reduce(
        (sum, item) => sum + Number(item.variant.price) * item.quantity,
        0,
      );
      const order = await tx.order.create({
        data: {
          buyerId: userId,
          cartId: cart.id,
          checkoutKey: data.checkoutKey,
          currency: 'UAH',
          totalAmount,
        },
      });

      const deliveryAddress = address
        ? {
            recipientName: address.recipientName,
            phone: address.phone,
            countryCode: address.countryCode,
            city: address.city,
            addressLine: address.addressLine,
            postalCode: address.postalCode,
          }
        : undefined;

      for (const [storeId, items] of groups) {
        const subtotal = items.reduce(
          (sum, item) => sum + Number(item.variant.price) * item.quantity,
          0,
        );
        const sellerOrder = await tx.sellerOrder.create({
          data: {
            orderId: order.id,
            storeId,
            deliveryMethod: data.deliveryMethod,
            deliveryAddress,
            pickupDetails: data.pickupDetails,
            comment: data.comment,
            subtotal,
            totalAmount: subtotal,
          },
        });

        await tx.orderStatusHistory.create({
          data: {
            sellerOrderId: sellerOrder.id,
            changedById: userId,
            toStatus: 'pending',
            reason: 'Order created',
          },
        });

        for (const item of items) {
          const lineTotal = Number(item.variant.price) * item.quantity;
          const orderItem = await tx.orderItem.create({
            data: {
              sellerOrderId: sellerOrder.id,
              variantId: item.variantId,
              productTitle: item.variant.product.title,
              skuSnapshot: item.variant.sku,
              optionsSnapshot: item.variant.options === null ? {} : item.variant.options,
              unitPrice: item.variant.price,
              quantity: item.quantity,
              lineTotal,
            },
          });

          const updated = await tx.inventory.updateMany({
            where: { variantId: item.variantId, quantity: { gte: item.quantity } },
            data: { quantity: { decrement: item.quantity } },
          });
          if (updated.count === 0) throw new Error('INSUFFICIENT_INVENTORY');

          await tx.inventoryHistory.create({
            data: {
              variantId: item.variantId,
              orderItemId: orderItem.id,
              change: -item.quantity,
              quantityAfter: item.variant.inventory!.quantity - item.quantity,
              type: 'purchase',
            },
          });
        }
      }

      await tx.cart.update({ where: { id: cart.id }, data: { status: 'converted' } });
      return tx.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
    });
  }

  async findAllByBuyer(userId: number, pagination: PaginationParams): Promise<Paginated<Order>> {
    const where = { buyerId: userId } satisfies Prisma.OrderWhereInput;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip: pagination.offset,
        take: pagination.limit,
      }),
      this.prisma.order.count({ where }),
    ]);
    return { items, total, page: pagination.page, limit: pagination.limit };
  }

  findByIdForBuyer(id: number, userId: number): Promise<Order | null> {
    return this.prisma.order.findFirst({ where: { id, buyerId: userId }, include: orderInclude });
  }

  async cancelByBuyer(id: number, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id, buyerId: userId },
        include: { sellerOrders: { include: { items: true } } },
      });
      if (!order) throw new Error('ORDER_NOT_FOUND');
      if (order.sellerOrders.some((sellerOrder) => sellerOrder.status !== 'pending')) {
        throw new Error('ORDER_CANNOT_CANCEL');
      }

      for (const sellerOrder of order.sellerOrders) {
        for (const item of sellerOrder.items) {
          const inventory = await tx.inventory.update({
            where: { variantId: item.variantId },
            data: { quantity: { increment: item.quantity } },
          });
          await tx.inventoryHistory.create({
            data: {
              variantId: item.variantId,
              orderItemId: item.id,
              change: item.quantity,
              quantityAfter: inventory.quantity,
              type: 'cancellation',
            },
          });
        }
        await tx.sellerOrder.update({
          where: { id: sellerOrder.id },
          data: { status: 'cancelled' },
        });
        await tx.orderStatusHistory.create({
          data: {
            sellerOrderId: sellerOrder.id,
            changedById: userId,
            fromStatus: 'pending',
            toStatus: 'cancelled',
            reason: 'Cancelled by buyer',
          },
        });
      }

      return tx.order.findUniqueOrThrow({ where: { id }, include: orderInclude });
    });
  }

  async findAllSellerOrders(
    ownerId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<SellerOrder>> {
    const where = { store: { ownerId } } satisfies Prisma.SellerOrderWhereInput;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.sellerOrder.findMany({
        where,
        include: sellerOrderInclude,
        orderBy: { createdAt: 'desc' },
        skip: pagination.offset,
        take: pagination.limit,
      }),
      this.prisma.sellerOrder.count({ where }),
    ]);
    return { items, total, page: pagination.page, limit: pagination.limit };
  }

  async findSellerOrderStatus(id: number, ownerId: number): Promise<OrderStatus | null> {
    const sellerOrder = await this.prisma.sellerOrder.findFirst({
      where: { id, store: { ownerId } },
      select: { status: true },
    });
    return sellerOrder?.status ?? null;
  }

  async updateSellerOrderStatus(id: number, ownerId: number, status: OrderStatus) {
    return this.prisma.$transaction(async (tx) => {
      const sellerOrder = await tx.sellerOrder.findFirst({
        where: { id, store: { ownerId } },
        select: { id: true, status: true },
      });
      if (!sellerOrder) throw new Error('SELLER_ORDER_NOT_FOUND');

      await tx.sellerOrder.update({ where: { id }, data: { status } });
      await tx.orderStatusHistory.create({
        data: {
          sellerOrderId: id,
          changedById: ownerId,
          fromStatus: sellerOrder.status,
          toStatus: status,
        },
      });
      return tx.sellerOrder.findUniqueOrThrow({ where: { id }, include: sellerOrderInclude });
    });
  }
}
