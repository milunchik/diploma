import { Controller, Get, Param, ParseIntPipe, Patch, Query, UseGuards, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { ReviewQueryDto, UpdateReviewStatusReqDto } from '../dtos';
import { ReviewService } from '../services';

@ApiTags('admin-review')
@Controller('admin/review')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.admin)
@ApiBearerAuth('AccessToken')
export class AdminReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @ApiOperation({ summary: 'List reviews for moderation' })
  @Get()
  findAll(@Query() query: ReviewQueryDto) {
    return this.reviewService.findForAdmin(query);
  }

  @ApiOperation({ summary: 'Update review moderation status' })
  @Patch(':id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateReviewStatusReqDto) {
    return this.reviewService.updateStatus(id, dto);
  }
}
