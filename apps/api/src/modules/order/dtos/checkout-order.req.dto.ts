import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Prisma } from '@prisma/client';
import { DeliveryMethod } from '@prisma/client';
import { IsEnum, IsObject, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CheckoutOrderReqDto {
  @ApiProperty({ example: 'f36f3d52-f0f0-4e18-9da9-5abdc20d7b47' })
  @IsUUID()
  checkoutKey!: string;

  @ApiProperty({ enum: DeliveryMethod, example: DeliveryMethod.courier })
  @IsEnum(DeliveryMethod)
  deliveryMethod!: DeliveryMethod;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  addressId?: number;

  @ApiPropertyOptional({ example: { point: 'Kyiv central pickup' } })
  @IsOptional()
  @IsObject()
  pickupDetails?: Prisma.InputJsonValue;

  @ApiPropertyOptional({ example: 'Please call on arrival' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  comment?: string;
}
