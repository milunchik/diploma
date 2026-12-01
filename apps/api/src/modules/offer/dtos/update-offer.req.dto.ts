import { PartialType } from '@nestjs/swagger';
import { CreateOfferReqDto } from './create-offer.req.dto';

export class UpdateOfferReqDto extends PartialType(CreateOfferReqDto) {}
