import { Module } from '@nestjs/common';
import { ProductController } from './controllers/product.controller';
import { PrismaProductRepository } from './repositories/prisma-product.repository';
import { ProductRepository } from './repositories/product.repository';
import { ProductService } from './services/product.service';

@Module({
  controllers: [ProductController],
  providers: [
    ProductService,
    { provide: ProductRepository, useClass: PrismaProductRepository },
  ],
  exports: [ProductService, ProductRepository],
})
export class ProductModule {}
