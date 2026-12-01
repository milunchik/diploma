import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoryQueryDto } from '../dtos';
import { CategoryService } from '../services';

@ApiTags('category')
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @ApiOperation({ summary: 'List active product categories' })
  @Get()
  findAll(@Query() query: CategoryQueryDto) {
    return this.categoryService.findActive(query);
  }

  @ApiOperation({ summary: 'Get an active product category' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findActiveOne(id);
  }
}
