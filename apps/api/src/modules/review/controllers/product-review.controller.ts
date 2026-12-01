import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../shared/guards';
import { ReviewQueryDto } from '../dtos';
import { ReviewService } from '../services';

@ApiTags('review')
@Controller('product')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('AccessToken')
export class ProductReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @ApiOperation({ summary: 'List approved reviews for a product' })
  @Get(':productId/review')
  findForProduct(@Param('productId', ParseIntPipe) productId: number, @Query() query: ReviewQueryDto) {
    return this.reviewService.findForProduct(productId, query);
  }
}
