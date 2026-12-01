import { Body, Controller, Delete, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CreateStoreReqDto, UpdateStoreReqDto } from '../dtos';
import { StoreService } from '../services';

@ApiTags('store')
@Controller('store')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.seller)
@ApiBearerAuth('AccessToken')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @ApiOperation({ summary: 'Create the authenticated seller store' })
  @Post()
  create(@CurrentUser() ownerId: number, @Body() dto: CreateStoreReqDto) {
    return this.storeService.create(ownerId, dto);
  }

  @ApiOperation({ summary: 'Get the authenticated seller store' })
  @Get('me')
  findMine(@CurrentUser() ownerId: number) {
    return this.storeService.findMine(ownerId);
  }

  @ApiOperation({ summary: 'Update the authenticated seller store' })
  @Patch('me')
  update(@CurrentUser() ownerId: number, @Body() dto: UpdateStoreReqDto) {
    return this.storeService.update(ownerId, dto);
  }

  @ApiOperation({ summary: 'Delete the authenticated seller store' })
  @Delete('me')
  async delete(@CurrentUser() ownerId: number): Promise<{ deleted: true }> {
    await this.storeService.delete(ownerId);
    return { deleted: true };
  }
}
