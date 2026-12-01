import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CheckoutOrderReqDto, OrderQueryDto } from '../dtos';
import { OrderService } from '../services';

@ApiTags('order')
@Controller('order')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.buyer)
@ApiBearerAuth('AccessToken')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiOperation({ summary: 'Checkout the active buyer cart' })
  @Post('checkout')
  checkout(@CurrentUser() userId: number, @Body() dto: CheckoutOrderReqDto) {
    return this.orderService.checkout(userId, dto);
  }

  @ApiOperation({ summary: 'List buyer orders' })
  @Get('me')
  findMine(@CurrentUser() userId: number, @Query() query: OrderQueryDto) {
    const pagination = buildPagination(query.page, query.limit);
    return this.orderService.findMine(userId, pagination.page, pagination.limit);
  }

  @ApiOperation({ summary: 'Get a buyer order' })
  @Get(':id')
  findOne(@CurrentUser() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(userId, id);
  }

  @ApiOperation({ summary: 'Cancel a pending buyer order' })
  @Post(':id/cancel')
  cancel(@CurrentUser() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.orderService.cancel(userId, id);
  }
}
