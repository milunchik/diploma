import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { UpdateProductVariantReqDto } from '../dtos';
import { ProductVariantService } from '../services';

@ApiTags('product-variant')
@Controller('product-variant')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.seller)
@ApiBearerAuth('AccessToken')
export class ProductVariantController {
  constructor(private readonly productVariantService: ProductVariantService) {}

  @ApiOperation({ summary: 'Get an owned product variant' })
  @Get(':id')
  findOne(@CurrentUser() ownerId: number, @Param('id', ParseIntPipe) id: number) {
    return this.productVariantService.findOne(id, ownerId);
  }

  @ApiOperation({ summary: 'Update an owned product variant' })
  @Patch(':id')
  update(
    @CurrentUser() ownerId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductVariantReqDto,
  ) {
    return this.productVariantService.update(id, ownerId, dto);
  }

  @ApiOperation({ summary: 'Delete an owned product variant' })
  @Delete(':id')
  async delete(
    @CurrentUser() ownerId: number,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ deleted: true }> {
    await this.productVariantService.delete(id, ownerId);
    return { deleted: true };
  }
}
