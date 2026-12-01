import { PartialType } from '@nestjs/swagger';
import { CreateReviewReqDto } from './create-review.req.dto';

export class UpdateReviewReqDto extends PartialType(CreateReviewReqDto) {}
