import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { UserPreferencesController } from './controllers/user-preferences.controller';
import { PrismaUserPreferencesRepository } from './repositories/prisma-user-preferences.repository';
import { UserPreferencesRepository } from './repositories/user-preferences.repository';
import { UserPreferencesService } from './services/user-preferences.service';

@Module({
  imports: [UserModule],
  controllers: [UserPreferencesController],
  providers: [
    UserPreferencesService,
    { provide: UserPreferencesRepository, useClass: PrismaUserPreferencesRepository },
  ],
  exports: [UserPreferencesService, UserPreferencesRepository],
})
export class UserPreferencesModule {}
