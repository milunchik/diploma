import { Type } from 'class-transformer';
import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsArray, ValidateNested } from 'class-validator';
import { CreateProductReqDto } from './create-product.req.dto';
import { UpdateProductVariantReqDto } from './update-product-variant.req.dto';

export class UpdateProductReqDto extends OmitType(
  PartialType(CreateProductReqDto),
  ['variants'] as const,
) {
  @ApiPropertyOptional({ type: [UpdateProductVariantReqDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateProductVariantReqDto)
  variants?: UpdateProductVariantReqDto[];
}
