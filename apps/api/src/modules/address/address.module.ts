import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { AddressController } from './controllers/address.controller';
import { PrismaAddressRepository } from './repositories/prisma-address.repository';
import { AddressRepository } from './repositories/address.repository';
import { AddressService } from './services/address.service';

@Module({
  imports: [UserModule],
  controllers: [AddressController],
  providers: [
    AddressService,
    { provide: AddressRepository, useClass: PrismaAddressRepository },
  ],
  exports: [AddressService, AddressRepository],
})
export class AddressModule {}
