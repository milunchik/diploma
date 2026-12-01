import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory';
import { UserModule } from '../user';
import { ProductVariantController } from './controllers/product-variant.controller';
import { ProductVariantsController } from './controllers/product-variants.controller';
import { PrismaProductVariantRepository } from './repositories/prisma-product-variant.repository';
import { ProductVariantRepository } from './repositories/product-variant.repository';
import { ProductVariantService } from './services/product-variant.service';

@Module({
  imports: [InventoryModule, UserModule],
  controllers: [ProductVariantController, ProductVariantsController],
  providers: [
    ProductVariantService,
    { provide: ProductVariantRepository, useClass: PrismaProductVariantRepository },
  ],
  exports: [ProductVariantService, ProductVariantRepository],
})
export class ProductVariantModule {}
