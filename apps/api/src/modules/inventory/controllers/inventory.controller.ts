import { Controller, Get, Param, ParseIntPipe, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { buildPagination } from '../../../shared/helpers';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { AdjustInventoryReqDto, InventoryHistoryQueryDto } from '../dtos';
import { InventoryService } from '../services';

@ApiTags('inventory')
@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.seller)
@ApiBearerAuth('AccessToken')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @ApiOperation({ summary: 'Get inventory for an owned product variant' })
  @Get('variant/:variantId')
  findForVariant(
    @CurrentUser() ownerId: number,
    @Param('variantId', ParseIntPipe) variantId: number,
  ) {
    return this.inventoryService.findForVariant(variantId, ownerId);
  }

  @ApiOperation({ summary: 'Get inventory history for an owned product variant' })
  @Get('variant/:variantId/history')
  findHistory(
    @CurrentUser() ownerId: number,
    @Param('variantId', ParseIntPipe) variantId: number,
    @Query() query: InventoryHistoryQueryDto,
  ) {
    return this.inventoryService.findHistory(
      variantId,
      ownerId,
      buildPagination(query.page, query.limit),
    );
  }

  @ApiOperation({ summary: 'Adjust inventory for an owned product variant' })
  @Post('variant/:variantId/adjust')
  adjust(
    @CurrentUser() ownerId: number,
    @Param('variantId', ParseIntPipe) variantId: number,
    @Body() dto: AdjustInventoryReqDto,
  ) {
    return this.inventoryService.adjust(variantId, ownerId, dto);
  }
}
