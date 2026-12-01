import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RefreshReqDto {
  @ApiProperty({ type: String, description: 'JWT refresh token' })
  @IsString()
  @IsOptional()
  refreshToken?: string;
}
