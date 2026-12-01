import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { AddCartItemReqDto, UpdateCartItemReqDto } from '../dtos';
import { CartService } from '../services';

@ApiTags('cart')
@Controller('cart')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.buyer)
@ApiBearerAuth('AccessToken')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @ApiOperation({ summary: 'Get the authenticated buyer cart' })
  @Get('me')
  findMine(@CurrentUser() userId: number) {
    return this.cartService.findMine(userId);
  }

  @ApiOperation({ summary: 'Add a variant to the cart' })
  @Post('me/items')
  addItem(@CurrentUser() userId: number, @Body() dto: AddCartItemReqDto) {
    return this.cartService.addItem(userId, dto);
  }

  @ApiOperation({ summary: 'Update a cart item quantity' })
  @Patch('me/items/:itemId')
  updateItem(
    @CurrentUser() userId: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: UpdateCartItemReqDto,
  ) {
    return this.cartService.updateItem(userId, itemId, dto);
  }

  @ApiOperation({ summary: 'Remove an item from the cart' })
  @Delete('me/items/:itemId')
  removeItem(@CurrentUser() userId: number, @Param('itemId', ParseIntPipe) itemId: number) {
    return this.cartService.removeItem(userId, itemId);
  }

  @ApiOperation({ summary: 'Clear the cart' })
  @Delete('me/items')
  clear(@CurrentUser() userId: number) {
    return this.cartService.clear(userId);
  }
}
