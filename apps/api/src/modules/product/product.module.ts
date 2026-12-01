import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { ProductController } from './controllers/product.controller';
import { PrismaProductRepository } from './repositories/prisma-product.repository';
import { ProductRepository } from './repositories/product.repository';
import { ProductService } from './services/product.service';

@Module({
  imports: [UserModule],
  controllers: [ProductController],
  providers: [
    ProductService,
    { provide: ProductRepository, useClass: PrismaProductRepository },
  ],
  exports: [ProductService, ProductRepository],
})
export class ProductModule {}
