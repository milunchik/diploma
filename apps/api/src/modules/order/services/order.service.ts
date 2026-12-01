import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CheckoutOrderReqDto } from '../dtos';
import { OrderRepository } from '../repositories';
import { buildPagination } from '../../../shared/helpers';

@Injectable()
export class OrderService {
  constructor(private readonly orderRepository: OrderRepository) {}

  async checkout(userId: number, dto: CheckoutOrderReqDto) {
    try {
      return await this.orderRepository.checkout(userId, {
        checkoutKey: dto.checkoutKey,
        deliveryMethod: dto.deliveryMethod,
        addressId: dto.addressId,
        pickupDetails: dto.pickupDetails,
        comment: dto.comment?.trim(),
      });
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  findMine(userId: number, page: number, limit: number) {
    return this.orderRepository.findAllByBuyer(userId, buildPagination(page, limit));
  }

  async findOne(userId: number, id: number) {
    const order = await this.orderRepository.findByIdForBuyer(id, userId);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async cancel(userId: number, id: number) {
    try {
      return await this.orderRepository.cancelByBuyer(id, userId);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  private handleError(error: unknown): void {
    if (!(error instanceof Error)) return;
    if (error.message === 'CART_EMPTY') throw new ConflictException('Cart is empty');
    if (error.message === 'ADDRESS_NOT_FOUND') throw new NotFoundException('Address not found');
    if (error.message === 'PICKUP_DETAILS_REQUIRED') throw new ConflictException('Pickup details are required');
    if (error.message === 'ITEM_NOT_AVAILABLE') throw new ConflictException('A cart item is no longer available');
    if (error.message === 'INSUFFICIENT_INVENTORY') throw new ConflictException('Insufficient inventory');
    if (error.message === 'ORDER_NOT_FOUND') throw new NotFoundException('Order not found');
    if (error.message === 'ORDER_CANNOT_CANCEL') throw new ConflictException('Order cannot be cancelled at this stage');
  }
}
