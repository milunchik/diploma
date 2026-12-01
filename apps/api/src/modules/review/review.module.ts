import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { AdminReviewController } from './controllers/admin-review.controller';
import { ProductReviewController } from './controllers/product-review.controller';
import { ReviewController } from './controllers/review.controller';
import { PrismaReviewRepository } from './repositories/prisma-review.repository';
import { ReviewRepository } from './repositories/review.repository';
import { ReviewService } from './services/review.service';

@Module({
  imports: [UserModule],
  controllers: [ReviewController, ProductReviewController, AdminReviewController],
  providers: [ReviewService, { provide: ReviewRepository, useClass: PrismaReviewRepository }],
  exports: [ReviewService, ReviewRepository],
})
export class ReviewModule {}
