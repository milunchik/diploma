import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, Min } from 'class-validator';

export class AddCartItemReqDto {
  @ApiProperty({ example: 12, required: false, description: 'Use when the selected variant is known.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  variantId?: number;

  @ApiProperty({ example: 12, required: false, description: 'Product id; the default active variant is selected by the API.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  productId?: number;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;
}
