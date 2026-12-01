import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../shared/decorators';
import { JwtAuthGuard } from '../../../shared/guards';
import { CreateAddressReqDto, UpdateAddressReqDto } from '../dtos';
import { AddressService } from '../services';

@ApiTags('address')
@Controller('address')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('AccessToken')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @ApiOperation({ summary: 'List the authenticated user addresses' })
  @Get('me')
  findMine(@CurrentUser() userId: number) {
    return this.addressService.findMine(userId);
  }

  @ApiOperation({ summary: 'Get an owned address' })
  @Get(':id')
  findOne(@CurrentUser() userId: number, @Param('id', ParseIntPipe) addressId: number) {
    return this.addressService.findOne(userId, addressId);
  }

  @ApiOperation({ summary: 'Create an address' })
  @Post()
  create(@CurrentUser() userId: number, @Body() dto: CreateAddressReqDto) {
    return this.addressService.create(userId, dto);
  }

  @ApiOperation({ summary: 'Update an owned address' })
  @Patch(':id')
  update(
    @CurrentUser() userId: number,
    @Param('id', ParseIntPipe) addressId: number,
    @Body() dto: UpdateAddressReqDto,
  ) {
    return this.addressService.update(userId, addressId, dto);
  }

  @ApiOperation({ summary: 'Set an owned address as default' })
  @Post(':id/default')
  setDefault(@CurrentUser() userId: number, @Param('id', ParseIntPipe) addressId: number) {
    return this.addressService.setDefault(userId, addressId);
  }

  @ApiOperation({ summary: 'Delete an owned address' })
  @Delete(':id')
  async delete(
    @CurrentUser() userId: number,
    @Param('id', ParseIntPipe) addressId: number,
  ): Promise<{ deleted: true }> {
    await this.addressService.delete(userId, addressId);
    return { deleted: true };
  }
}
