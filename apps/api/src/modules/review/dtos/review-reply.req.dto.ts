import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ReviewReplyReqDto {
  @ApiProperty({ example: 'Thank you for your thoughtful feedback.' })
  @IsNotEmpty()
  @IsString()
  text!: string;
}
