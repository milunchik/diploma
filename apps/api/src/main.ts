import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { config } from 'dotenv';
import { resolve } from 'node:path';
import { PrismaService, AppConfigService } from './infrastructure';
import { CorsCallback, CorsOrigin } from './shared/types';

config({
  path: [resolve(__dirname, '../.env'), resolve(__dirname, '../../../.env')],
});

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.use(
    helmet({
      crossOriginOpenerPolicy: false,
      crossOriginEmbedderPolicy: false,
      originAgentCluster: false,
    }),
  );

  app.use(cookieParser());

  const configService = app.get(AppConfigService);

  const rawCors =
    configService.cors.cors || process.env.WEB_URL || 'http://localhost:3000';
  const allowedOrigins = rawCors
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (configService.cors.enabled) {
    app.enableCors({
      origin: (origin: CorsOrigin, callback: CorsCallback): void => {
        if (!origin) {
          callback(null, true);
          return;
        }

        const normalized = origin.trim();

        if (
          allowedOrigins.length === 0 ||
          allowedOrigins.includes('*') ||
          allowedOrigins.includes(normalized)
        ) {
          callback(null, true);
          return;
        }

        callback(new Error('Not allowed by CORS'), false);
      },
      credentials:
        configService.cors.credentials !== undefined
          ? Boolean(configService.cors.credentials)
          : true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    });
  }

  const prisma = app.get(PrismaService);
  await prisma.$connect();

  if (configService.nodeEnv === 'dev') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('API')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'Authorization',
          description: 'Enter access token',
          in: 'header',
        },
        'AccessToken',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api-docs', app, document);

    console.log(
      `Swagger available at http://localhost:${configService.port}/api-docs`,
    );
  }

  await app.listen(configService.port);

  console.log(`Server is running on http://localhost:${configService.port}`);
}

void bootstrap();
