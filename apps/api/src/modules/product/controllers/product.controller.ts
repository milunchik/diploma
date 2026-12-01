import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CreateProductReqDto, UpdateProductReqDto } from '../dtos';
import { ProductService } from '../services';

@ApiTags('product')
@Controller('product')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.seller)
@ApiBearerAuth('AccessToken')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @ApiOperation({ summary: 'List products in the authenticated seller store' })
  @Get('me')
  findMine(@CurrentUser() ownerId: number) {
    return this.productService.findMine(ownerId);
  }

  @ApiOperation({ summary: 'Get an owned product' })
  @Get(':id')
  findOne(@CurrentUser() ownerId: number, @Param('id', ParseIntPipe) productId: number) {
    return this.productService.findOne(ownerId, productId);
  }

  @ApiOperation({ summary: 'Create a product in the authenticated seller store' })
  @Post()
  create(@CurrentUser() ownerId: number, @Body() dto: CreateProductReqDto) {
    return this.productService.create(ownerId, dto);
  }

  @ApiOperation({ summary: 'Update an owned product' })
  @Patch(':id')
  update(
    @CurrentUser() ownerId: number,
    @Param('id', ParseIntPipe) productId: number,
    @Body() dto: UpdateProductReqDto,
  ) {
    return this.productService.update(ownerId, productId, dto);
  }

  @ApiOperation({ summary: 'Delete an owned product' })
  @Delete(':id')
  async delete(
    @CurrentUser() ownerId: number,
    @Param('id', ParseIntPipe) productId: number,
  ): Promise<{ deleted: true }> {
    await this.productService.delete(ownerId, productId);
    return { deleted: true };
  }
}
