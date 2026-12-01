import { PartialType } from '@nestjs/swagger';
import { ProductVariantReqDto } from './product-variant.req.dto';

export class UpdateProductVariantReqDto extends PartialType(ProductVariantReqDto) {}
