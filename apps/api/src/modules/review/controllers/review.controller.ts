import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser, Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import {
  CreateReviewReqDto,
  ReviewQueryDto,
  ReviewReplyReqDto,
  UpdateReviewReqDto,
} from '../dtos';
import { ReviewService } from '../services';

@ApiTags('review')
@Controller('review')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('AccessToken')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @ApiOperation({ summary: 'Create a review for a completed order item' })
  @Post()
  @Roles(Role.buyer)
  create(@CurrentUser() userId: number, @Body() dto: CreateReviewReqDto) {
    return this.reviewService.create(userId, dto);
  }

  @ApiOperation({ summary: 'List the authenticated buyer reviews' })
  @Get('me')
  @Roles(Role.buyer)
  findMine(@CurrentUser() userId: number, @Query() query: ReviewQueryDto) {
    return this.reviewService.findMine(userId, query);
  }

  @ApiOperation({ summary: 'Get an owned review' })
  @Get(':id')
  @Roles(Role.buyer)
  findOne(@CurrentUser() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.reviewService.findOne(userId, id);
  }

  @ApiOperation({ summary: 'Update a pending review' })
  @Patch(':id')
  @Roles(Role.buyer)
  update(
    @CurrentUser() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReviewReqDto,
  ) {
    return this.reviewService.update(userId, id, dto);
  }

  @ApiOperation({ summary: 'Delete a pending review' })
  @Delete(':id')
  @Roles(Role.buyer)
  async delete(@CurrentUser() userId: number, @Param('id', ParseIntPipe) id: number) {
    await this.reviewService.delete(userId, id);
    return { deleted: true };
  }

  @ApiOperation({ summary: 'Reply to a review for the seller store' })
  @Post(':id/reply')
  @Roles(Role.seller)
  createReply(@CurrentUser() ownerId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: ReviewReplyReqDto) {
    return this.reviewService.createReply(ownerId, id, dto);
  }

  @ApiOperation({ summary: 'Update a seller review reply' })
  @Patch(':id/reply')
  @Roles(Role.seller)
  updateReply(@CurrentUser() ownerId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: ReviewReplyReqDto) {
    return this.reviewService.updateReply(ownerId, id, dto);
  }

  @ApiOperation({ summary: 'Delete a seller review reply' })
  @Delete(':id/reply')
  @Roles(Role.seller)
  async deleteReply(@CurrentUser() ownerId: number, @Param('id', ParseIntPipe) id: number) {
    await this.reviewService.deleteReply(ownerId, id);
    return { deleted: true };
  }
}
