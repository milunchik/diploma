import type { Order, OrderStatus, Prisma, SellerOrder } from '@prisma/client';
import type { PaginationParams, Paginated } from '../../../shared/types';

export type CheckoutData = {
  checkoutKey: string;
  deliveryMethod: 'courier' | 'pickup';
  addressId?: number;
  pickupDetails?: Prisma.InputJsonValue;
  comment?: string;
};

export abstract class OrderRepository {
  abstract checkout(userId: number, data: CheckoutData): Promise<Order>;
  abstract findAllByBuyer(userId: number, pagination: PaginationParams): Promise<Paginated<Order>>;
  abstract findByIdForBuyer(id: number, userId: number): Promise<Order | null>;
  abstract cancelByBuyer(id: number, userId: number): Promise<Order>;
  abstract findAllSellerOrders(
    ownerId: number,
    pagination: PaginationParams,
  ): Promise<Paginated<SellerOrder>>;
  abstract findSellerOrderStatus(id: number, ownerId: number): Promise<OrderStatus | null>;
  abstract updateSellerOrderStatus(
    id: number,
    ownerId: number,
    status: OrderStatus,
  ): Promise<SellerOrder>;
}
