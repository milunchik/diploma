import { Module } from '@nestjs/common';
import { UserModule } from '../user';
import { ProfileController } from './controllers/profile.controller';
import { PrismaProfileRepository } from './repositories/prisma-profile.repository';
import { ProfileRepository } from './repositories/profile.repository';
import { ProfileService } from './services/profile.service';

@Module({
  imports: [UserModule],
  controllers: [ProfileController],
  providers: [ProfileService, { provide: ProfileRepository, useClass: PrismaProfileRepository }],
  exports: [ProfileService, ProfileRepository],
})
export class ProfileModule {}
