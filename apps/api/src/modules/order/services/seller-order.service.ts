import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import { UpdateSellerOrderStatusReqDto } from '../dtos';
import { OrderRepository } from '../repositories';

const transitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending: [OrderStatus.processing, OrderStatus.cancelled],
  processing: [OrderStatus.shipped, OrderStatus.on_hold, OrderStatus.cancelled],
  shipped: [OrderStatus.out_of_delivery, OrderStatus.on_hold],
  out_of_delivery: [OrderStatus.completed],
  on_hold: [OrderStatus.processing, OrderStatus.cancelled],
};

@Injectable()
export class SellerOrderService {
  constructor(private readonly orderRepository: OrderRepository) {}

  findMine(ownerId: number, page: number, limit: number) {
    return this.orderRepository.findAllSellerOrders(ownerId, buildPagination(page, limit));
  }

  async updateStatus(ownerId: number, id: number, dto: UpdateSellerOrderStatusReqDto) {
    const currentStatus = await this.orderRepository.findSellerOrderStatus(id, ownerId);
    if (!currentStatus) throw new NotFoundException('Seller order not found');
    if (!transitions[currentStatus]?.includes(dto.status)) {
      throw new ConflictException('Invalid seller order status transition');
    }

    try {
      return await this.orderRepository.updateSellerOrderStatus(id, ownerId, dto.status);
    } catch (error) {
      if (error instanceof Error && error.message === 'SELLER_ORDER_NOT_FOUND') {
        throw new NotFoundException('Seller order not found');
      }
      throw error;
    }
  }
}
