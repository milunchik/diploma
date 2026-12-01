import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { OrderController } from './controllers/order.controller';
import { SellerOrderController } from './controllers/seller-order.controller';
import { PrismaOrderRepository } from './repositories/prisma-order.repository';
import { OrderRepository } from './repositories/order.repository';
import { OrderService, SellerOrderService } from './services';

@Module({
  imports: [UserModule],
  controllers: [OrderController, SellerOrderController],
  providers: [
    OrderService,
    SellerOrderService,
    { provide: OrderRepository, useClass: PrismaOrderRepository },
  ],
  exports: [OrderService, SellerOrderService, OrderRepository],
})
export class OrderModule {}
