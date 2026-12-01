import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { UserEventController } from './controllers/user-event.controller';
import { PrismaUserEventRepository } from './repositories/prisma-user-event.repository';
import { UserEventRepository } from './repositories/user-event.repository';
import { UserEventService } from './services/user-event.service';

@Module({
  imports: [UserModule],
  controllers: [UserEventController],
  providers: [
    UserEventService,
    { provide: UserEventRepository, useClass: PrismaUserEventRepository },
  ],
  exports: [UserEventService, UserEventRepository],
})
export class UserEventModule {}
