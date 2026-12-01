import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Min } from 'class-validator';

export class ProductImageReqDto {
  @ApiProperty({ example: 'https://example.com/product.png' })
  @IsNotEmpty()
  @IsUrl()
  url!: string;

  @ApiPropertyOptional({ example: 'Black chronograph watch' })
  @IsOptional()
  @IsString()
  altText?: string;

  @ApiPropertyOptional({ example: 0, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
