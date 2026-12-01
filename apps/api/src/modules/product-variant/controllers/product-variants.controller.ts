import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CreateProductVariantReqDto } from '../dtos';
import { ProductVariantService } from '../services';

@ApiTags('product-variant')
@Controller('product/:productId/variant')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.seller)
@ApiBearerAuth('AccessToken')
export class ProductVariantsController {
  constructor(private readonly productVariantService: ProductVariantService) {}

  @ApiOperation({ summary: 'List variants for an owned product' })
  @Get()
  findMine(@CurrentUser() ownerId: number, @Param('productId', ParseIntPipe) productId: number) {
    return this.productVariantService.findMine(productId, ownerId);
  }

  @ApiOperation({ summary: 'Create a variant for an owned product' })
  @Post()
  create(
    @CurrentUser() ownerId: number,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateProductVariantReqDto,
  ) {
    return this.productVariantService.create(productId, ownerId, dto);
  }
}
