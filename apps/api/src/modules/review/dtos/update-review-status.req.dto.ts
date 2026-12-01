import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ReviewStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateReviewStatusReqDto {
  @ApiProperty({ enum: ReviewStatus, example: ReviewStatus.approved })
  @IsEnum(ReviewStatus)
  status!: ReviewStatus;

  @ApiPropertyOptional({ example: 'Approved after moderation.' })
  @IsOptional()
  @IsString()
  moderationReason?: string;
}
