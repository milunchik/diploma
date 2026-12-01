import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt } from 'class-validator';

export class AdjustInventoryReqDto {
  @ApiProperty({ example: 10, description: 'Positive or negative quantity change' })
  @IsInt()
  change!: number;

  @ApiProperty({ enum: ['restock', 'adjustment'], example: 'restock' })
  @IsIn(['restock', 'adjustment'])
  type!: 'restock' | 'adjustment';
}
