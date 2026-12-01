import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Prisma } from '@prisma/client';
import { IsArray, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, Matches, ValidateNested } from 'class-validator';
import { ProductImageReqDto } from './product-image.req.dto';
import { ProductVariantReqDto } from './product-variant.req.dto';

export class CreateProductReqDto {
  @ApiProperty({ example: 'Minimalist Chronograph' })
  @IsNotEmpty()
  @IsString()
  title!: string;

  @ApiProperty({ example: 'minimalist-chronograph' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @ApiProperty({ example: 'A refined everyday chronograph.' })
  @IsNotEmpty()
  @IsString()
  description!: string;

  @ApiPropertyOptional({ example: { material: 'steel' } })
  @IsOptional()
  @IsObject()
  characteristics?: Prisma.InputJsonValue;

  @ApiPropertyOptional({ example: [2] })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  categoryIds?: number[];

  @ApiPropertyOptional({ type: [ProductImageReqDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductImageReqDto)
  images?: ProductImageReqDto[];

  @ApiProperty({ type: [ProductVariantReqDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantReqDto)
  variants!: ProductVariantReqDto[];
}
