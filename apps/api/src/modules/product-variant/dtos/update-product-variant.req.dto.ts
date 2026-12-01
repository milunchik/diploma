import { PartialType } from '@nestjs/swagger';
import { CreateProductVariantReqDto } from './create-product-variant.req.dto';

export class UpdateProductVariantReqDto extends PartialType(CreateProductVariantReqDto) {}
