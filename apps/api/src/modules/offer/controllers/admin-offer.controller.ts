import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CreateOfferReqDto, OfferQueryDto, UpdateOfferStatusReqDto } from '../dtos';
import { OfferService } from '../services';

@ApiTags('admin-offer')
@Controller('admin/offer')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.admin)
@ApiBearerAuth('AccessToken')
export class AdminOfferController {
  constructor(private readonly offerService: OfferService) {}
  @Get() findAll(@Query() query: OfferQueryDto) { return this.offerService.findAllAdmin(query); }
  @Post() create(@CurrentUser() adminId: number, @Body() dto: CreateOfferReqDto, @Query('storeId') storeId?: string) { return this.offerService.createAdmin(adminId, storeId ? Number(storeId) : undefined, dto); }
  @Patch(':id/status') updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOfferStatusReqDto) { return this.offerService.updateStatus(id, dto); }
}
