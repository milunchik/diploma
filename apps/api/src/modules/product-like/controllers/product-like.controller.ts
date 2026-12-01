import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { ProductLikeQueryDto } from '../dtos';
import { ProductLikeService } from '../services';

@ApiTags('product-like')
@Controller('product-like')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.buyer)
@ApiBearerAuth('AccessToken')
export class ProductLikeController {
  constructor(private readonly productLikeService: ProductLikeService) {}

  @ApiOperation({ summary: 'Like an approved product' })
  @Put(':productId')
  like(
    @CurrentUser() userId: number,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.productLikeService.like(userId, productId);
  }

  @ApiOperation({ summary: 'Unlike a product' })
  @Delete(':productId')
  unlike(
    @CurrentUser() userId: number,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.productLikeService.unlike(userId, productId);
  }

  @ApiOperation({ summary: 'List the authenticated buyer liked products' })
  @Get('me')
  findMine(@CurrentUser() userId: number, @Query() query: ProductLikeQueryDto) {
    return this.productLikeService.findMine(userId, buildPagination(query.page, query.limit));
  }
}
