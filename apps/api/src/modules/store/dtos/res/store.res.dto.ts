import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Store } from '@prisma/client';

export class StoreResDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 42 })
  ownerId!: number;

  @ApiProperty({ example: 'North Studio' })
  name!: string;

  @ApiProperty({ example: 'north-studio' })
  slug!: string;

  @ApiPropertyOptional({ example: 'Objects and essentials for a considered everyday.' })
  description!: string | null;

  @ApiPropertyOptional({ example: 'https://example.com/logo.png' })
  logoUrl!: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiPropertyOptional({ example: { theme: 'light' } })
  settings!: Store['settings'];

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
