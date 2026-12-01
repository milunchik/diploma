import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateUserPreferencesReqDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  personalizationEnabled?: boolean;

  @ApiPropertyOptional({ type: [Number], example: [1, 4, 7] })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  categoryIds?: number[];
}
