import { ApiPropertyOptional } from '@nestjs/swagger';
import { OfferStatus, OfferType } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../../shared/validation/dto/pagination.dto';

export class OfferQueryDto extends PaginationDto {
  @ApiPropertyOptional({ enum: OfferStatus }) @IsOptional() @IsEnum(OfferStatus) status?: OfferStatus;
  @ApiPropertyOptional({ enum: OfferType }) @IsOptional() @IsEnum(OfferType) type?: OfferType;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) storeId?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) categoryId?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) productId?: number;
}
