import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { AdminCategoryController } from './controllers/admin-category.controller';
import { CategoryController } from './controllers/category.controller';
import { PrismaCategoryRepository } from './repositories/prisma-category.repository';
import { CategoryRepository } from './repositories/category.repository';
import { CategoryService } from './services/category.service';

@Module({
  imports: [UserModule],
  controllers: [CategoryController, AdminCategoryController],
  providers: [CategoryService, { provide: CategoryRepository, useClass: PrismaCategoryRepository }],
  exports: [CategoryService, CategoryRepository],
})
export class CategoryModule {}
