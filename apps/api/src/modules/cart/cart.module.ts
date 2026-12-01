import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { CartController } from './controllers/cart.controller';
import { PrismaCartRepository } from './repositories/prisma-cart.repository';
import { CartRepository } from './repositories/cart.repository';
import { CartService } from './services/cart.service';

@Module({
  imports: [UserModule],
  controllers: [CartController],
  providers: [CartService, { provide: CartRepository, useClass: PrismaCartRepository }],
  exports: [CartService, CartRepository],
})
export class CartModule {}
