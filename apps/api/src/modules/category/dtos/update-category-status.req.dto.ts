import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateCategoryStatusReqDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isActive!: boolean;
}
