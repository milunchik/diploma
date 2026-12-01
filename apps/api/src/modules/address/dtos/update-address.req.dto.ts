import { PartialType } from '@nestjs/swagger';
import { CreateAddressReqDto } from './create-address.req.dto';

export class UpdateAddressReqDto extends PartialType(CreateAddressReqDto) {}
