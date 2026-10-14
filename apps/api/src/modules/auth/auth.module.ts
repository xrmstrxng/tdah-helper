import { Module } from '@nestjs/common';
import { ENV, type Env } from '../../shared/config/env.js';
import { Database } from '../../shared/db/database.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { BETTER_AUTH, createBetterAuth } from './better-auth.js';

@Module({
  controllers: [AuthController],
  providers: [
    {
      provide: BETTER_AUTH,
      inject: [ENV, Database],
      useFactory: (env: Env, database: Database) => createBetterAuth(env, database.db),
    },
    AuthService,
  ],
  exports: [AuthService],
})
export class AuthModule {}
