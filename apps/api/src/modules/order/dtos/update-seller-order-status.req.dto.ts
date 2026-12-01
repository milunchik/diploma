import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateSellerOrderStatusReqDto {
  @ApiProperty({ enum: OrderStatus, example: OrderStatus.processing })
  @IsEnum(OrderStatus)
  status!: OrderStatus;
}
