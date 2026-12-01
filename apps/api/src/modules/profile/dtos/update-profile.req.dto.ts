import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, Matches } from 'class-validator';
import { REGEX } from '../../../shared/constants';

export class UpdateProfileReqDto {
  @ApiPropertyOptional({ example: 'Alex Morgan' })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'alex@example.com' })
  @IsOptional()
  @IsEmail()
  @Matches(REGEX.EMAIL, { message: 'Email must be valid' })
  email?: string;

  @ApiPropertyOptional({ example: '+380671234567', nullable: true })
  @IsOptional()
  @IsPhoneNumber()
  phone?: string | null;
}
