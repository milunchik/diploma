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
import {
  AuthModule,
  ProductLikeModule,
  ProductModule,
  ProductVariantModule,
  InventoryModule,
  AddressModule,
  UserEventModule,
  CartModule,
  OrderModule,
  ReviewModule,
  OfferModule,
  UserPreferencesModule,
  ProfileModule,
  CategoryModule,
  StoreModule,
  UserModule,
} from './modules';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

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
    StoreModule,
    ProductModule,
    ProductLikeModule,
    ProductVariantModule,
    InventoryModule,
    AddressModule,
    UserEventModule,
    CartModule,
    OrderModule,
    ReviewModule,
    OfferModule,
    UserPreferencesModule,
    ProfileModule,
    CategoryModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
