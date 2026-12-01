import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { AdminOfferController } from './controllers/admin-offer.controller';
import { OfferController } from './controllers/offer.controller';
import { PrismaOfferRepository } from './repositories/prisma-offer.repository';
import { OfferRepository } from './repositories/offer.repository';
import { OfferService } from './services/offer.service';

@Module({
  imports: [UserModule],
  controllers: [OfferController, AdminOfferController],
  providers: [OfferService, { provide: OfferRepository, useClass: PrismaOfferRepository }],
  exports: [OfferService, OfferRepository],
})
export class OfferModule {}
