import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../../shared/decorators';
import { JwtAuthGuard, RolesGuard } from '../../../shared/guards';
import { CategoryQueryDto, CreateCategoryReqDto, UpdateCategoryReqDto, UpdateCategoryStatusReqDto } from '../dtos';
import { CategoryService } from '../services';

@ApiTags('admin-category')
@Controller('admin/category')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.admin)
@ApiBearerAuth('AccessToken')
export class AdminCategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @ApiOperation({ summary: 'List all product categories' })
  @Get()
  findAll(@Query() query: CategoryQueryDto) {
    return this.categoryService.findAllAdmin(query);
  }

  @ApiOperation({ summary: 'Create a product category' })
  @Post()
  create(@Body() dto: CreateCategoryReqDto) {
    return this.categoryService.create(dto);
  }

  @ApiOperation({ summary: 'Update a product category' })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryReqDto) {
    return this.categoryService.update(id, dto);
  }

  @ApiOperation({ summary: 'Activate or deactivate a product category' })
  @Patch(':id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryStatusReqDto) {
    return this.categoryService.updateStatus(id, dto);
  }
}
