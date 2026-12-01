import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CreateOfferReqDto, OfferQueryDto, UpdateOfferReqDto } from '../dtos';
import { OfferService } from '../services';

@ApiTags('offer')
@Controller('offer')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('AccessToken')
export class OfferController {
  constructor(private readonly offerService: OfferService) {}

  @Get('me') @Roles(Role.seller) findMine(@CurrentUser() ownerId: number, @Query() query: OfferQueryDto) { return this.offerService.findMine(ownerId, query); }
  @Get() @Roles(Role.buyer) findActive(@Query() query: OfferQueryDto) { return this.offerService.findActive(query); }
  @Get(':id') @Roles(Role.buyer) findOne(@Param('id', ParseIntPipe) id: number) { return this.offerService.findActiveOne(id); }
  @Post() @Roles(Role.seller) create(@CurrentUser() ownerId: number, @Body() dto: CreateOfferReqDto) { return this.offerService.create(ownerId, dto); }
  @Patch(':id') @Roles(Role.seller) update(@CurrentUser() ownerId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOfferReqDto) { return this.offerService.update(ownerId, id, dto); }
  @Delete(':id') @Roles(Role.seller) delete(@CurrentUser() ownerId: number, @Param('id', ParseIntPipe) id: number) { return this.offerService.delete(ownerId, id); }
}
