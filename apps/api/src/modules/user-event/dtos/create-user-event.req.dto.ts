import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Prisma } from '@prisma/client';
import { EventType } from '@prisma/client';
import { IsDate, IsEnum, IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateUserEventReqDto {
  @ApiProperty({ example: '8b8d7f50-1ed4-4f79-b4d5-810b9428f9d4' })
  @IsUUID()
  eventKey!: string;

  @ApiProperty({ enum: EventType, example: EventType.product_view })
  @IsEnum(EventType)
  type!: EventType;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  productId?: number;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  offerId?: number;

  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @IsInt()
  @Min(1)
  recommendationItemId?: number;

  @ApiPropertyOptional({ example: 'linen shirt' })
  @IsOptional()
  @IsString()
  searchQuery?: string;

  @ApiPropertyOptional({ example: 35000, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationMs?: number;

  @ApiPropertyOptional({ example: { surface: 'catalog' } })
  @IsOptional()
  context?: Prisma.InputJsonValue;

  @ApiProperty({ example: '2026-12-01T12:00:00.000Z' })
  @Type(() => Date)
  @IsDate()
  occurredAt!: Date;
}
