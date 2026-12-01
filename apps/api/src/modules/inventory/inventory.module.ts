import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { InventoryController } from './controllers/inventory.controller';
import { PrismaInventoryRepository } from './repositories/prisma-inventory.repository';
import { InventoryRepository } from './repositories/inventory.repository';
import { InventoryService } from './services/inventory.service';

@Module({
  imports: [UserModule],
  controllers: [InventoryController],
  providers: [
    InventoryService,
    { provide: InventoryRepository, useClass: PrismaInventoryRepository },
  ],
  exports: [InventoryService, InventoryRepository],
})
export class InventoryModule {}
