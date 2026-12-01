import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { ProductLikeController } from './controllers/product-like.controller';
import { PrismaProductLikeRepository } from './repositories/prisma-product-like.repository';
import { ProductLikeRepository } from './repositories/product-like.repository';
import { ProductLikeService } from './services/product-like.service';

@Module({
  imports: [UserModule],
  controllers: [ProductLikeController],
  providers: [
    ProductLikeService,
    { provide: ProductLikeRepository, useClass: PrismaProductLikeRepository },
  ],
  exports: [ProductLikeService, ProductLikeRepository],
})
export class ProductLikeModule {}
