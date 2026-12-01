import { Controller, Get, Param, ParseIntPipe, Patch, Query, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { OrderQueryDto, UpdateSellerOrderStatusReqDto } from '../dtos';
import { SellerOrderService } from '../services';

@ApiTags('seller-order')
@Controller('seller-order')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.seller)
@ApiBearerAuth('AccessToken')
export class SellerOrderController {
  constructor(private readonly sellerOrderService: SellerOrderService) {}

  @ApiOperation({ summary: 'List orders for the authenticated seller store' })
  @Get('me')
  findMine(@CurrentUser() ownerId: number, @Query() query: OrderQueryDto) {
    const pagination = buildPagination(query.page, query.limit);
    return this.sellerOrderService.findMine(ownerId, pagination.page, pagination.limit);
  }

  @ApiOperation({ summary: 'Update a seller order status' })
  @Patch(':id/status')
  updateStatus(
    @CurrentUser() ownerId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSellerOrderStatusReqDto,
  ) {
    return this.sellerOrderService.updateStatus(ownerId, id, dto);
  }
}
