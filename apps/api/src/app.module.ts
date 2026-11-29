import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {
  AppConfigModule,
  DatabaseModule,
  LoggerModule,
  CacheModule,
  MailModule,
} from './infrastructure';
import { SecurityModule } from './shared/security';
import { SharedModule } from './shared/shared.module';
import { AuthModule, UserModule } from './modules';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    SecurityModule,
    LoggerModule,
    CacheModule,
    MailModule,
    SharedModule,
    UserModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
