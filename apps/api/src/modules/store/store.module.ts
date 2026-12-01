import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { StoreController } from './controllers/store.controller';
import { PrismaStoreRepository } from './repositories/prisma-store.repository';
import { StoreRepository } from './repositories/store.repository';
import { StoreService } from './services/store.service';

@Module({
  imports: [UserModule],
  controllers: [StoreController],
  providers: [
    StoreService,
    { provide: StoreRepository, useClass: PrismaStoreRepository },
  ],
  exports: [StoreService, StoreRepository],
})
export class StoreModule {}
