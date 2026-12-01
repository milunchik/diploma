import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';
import { REGEX } from '../../../../shared/constants';

export class SignupReqDto {
  @ApiProperty({ type: String, example: 'example@gmail.com' })
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ type: String, example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ type: String, example: 'ExamplePassword123!' })
  @IsString()
  @MinLength(8, { message: 'The password must be at least 8 characters long' })
  @Matches(REGEX.PASSWORD, { message: 'Password must contain at least one uppercase letter and one number' })
  password!: string;
}
