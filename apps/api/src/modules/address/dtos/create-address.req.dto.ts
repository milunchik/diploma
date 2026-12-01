import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, Matches } from 'class-validator';

export class CreateAddressReqDto {
  @ApiPropertyOptional({ example: 'Home' })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiProperty({ example: 'Alex Morgan' })
  @IsNotEmpty()
  @IsString()
  recipientName!: string;

  @ApiProperty({ example: '+380671234567' })
  @IsNotEmpty()
  @IsPhoneNumber()
  phone!: string;

  @ApiProperty({ example: 'UA' })
  @IsNotEmpty()
  @Matches(/^[A-Za-z]{2}$/)
  countryCode!: string;

  @ApiProperty({ example: 'Kyiv' })
  @IsNotEmpty()
  @IsString()
  city!: string;

  @ApiProperty({ example: '12 Velyka Vasylkivska Street, Apt. 18' })
  @IsNotEmpty()
  @IsString()
  addressLine!: string;

  @ApiProperty({ example: '01001' })
  @IsNotEmpty()
  @IsString()
  postalCode!: string;

  @ApiPropertyOptional({ example: true, default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
