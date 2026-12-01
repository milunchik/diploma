import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DiscountType, OfferType } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsDate, IsEnum, IsInt, IsNumber, IsObject, IsOptional, IsString, Min } from 'class-validator';

export class CreateOfferReqDto {
  @ApiProperty() @IsString() title!: string;
  @ApiProperty({ enum: OfferType }) @IsEnum(OfferType) type!: OfferType;
  @ApiProperty({ enum: DiscountType }) @IsEnum(DiscountType) discountType!: DiscountType;
  @ApiProperty({ example: 15 }) @IsNumber() @Min(0) discountValue!: number;
  @ApiPropertyOptional({ example: 'UAH' }) @IsOptional() @IsString() currency?: string;
  @ApiProperty() @Type(() => Date) @IsDate() startAt!: Date;
  @ApiProperty() @Type(() => Date) @IsDate() endAt!: Date;
  @ApiPropertyOptional() @IsOptional() @IsInt() priority?: number;
  @ApiPropertyOptional() @IsOptional() @IsObject() conditions?: Record<string, unknown>;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) maxRedemptions?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) maxPerUser?: number;
  @ApiPropertyOptional({ type: [Number] }) @IsOptional() @IsArray() @IsInt({ each: true }) productIds?: number[];
  @ApiPropertyOptional({ type: [Number] }) @IsOptional() @IsArray() @IsInt({ each: true }) categoryIds?: number[];
}
