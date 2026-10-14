import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ENV, type Env } from '../../shared/config/env.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { CollectionsService } from '../collections/collections.service.js';
import { Database } from '../../shared/db/database.js';
import { AccessTokenVerifier } from './access-token-verifier.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { AuthController } from './auth.controller.js';
import { AuthRepository } from './auth.repository.js';
import { AuthService } from './auth.service.js';
import { BETTER_AUTH, createBetterAuth } from './better-auth.js';
import { MeController } from './me.controller.js';

@Module({
  imports: [
    CollectionsModule,
    ThrottlerModule.forRootAsync({
      inject: [ENV],
      useFactory: (env: Env) => ({
        throttlers: [{ ttl: 60_000, limit: env.AUTH_RATE_LIMIT_PER_MINUTE }],
      }),
    }),
  ],
  controllers: [AuthController, MeController],
  providers: [
    {
      provide: BETTER_AUTH,
      inject: [ENV, Database, CollectionsService],
      useFactory: (env: Env, database: Database, collections: CollectionsService) =>
        createBetterAuth(env, database.db, {
          onUserCreated: (userId) => collections.createSystemCollections(userId),
        }),
    },
    AuthService,
    AuthRepository,
    AccessTokenVerifier,
    { provide: APP_GUARD, useClass: AccessTokenGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
