import type { Writable } from 'node:stream';
import { Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { SyncModule } from './modules/sync/sync.module.js';
import { TranscriptionModule } from './modules/transcription/transcription.module.js';
import { TrashModule } from './modules/trash/trash.module.js';
import { ConfigModule } from './shared/config/config.module.js';
import type { Env } from './shared/config/env.js';
import { DatabaseModule } from './shared/db/database.module.js';
import { JobsModule } from './shared/jobs/jobs.module.js';
import { ProblemDetailsFilter } from './shared/errors/problem-details.filter.js';
import { LoggingModule } from './shared/logging/logging.module.js';
import { StorageModule } from './shared/storage/storage.module.js';

@Module({})
export class AppModule {
  static register(env: Env, options: { logDestination?: Writable } = {}): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigModule.register(env),
        LoggingModule.register(env, options.logDestination),
        DatabaseModule,
        JobsModule,
        StorageModule,
        HealthModule,
        AuthModule,
        SyncModule,
        TrashModule,
        TranscriptionModule,
      ],
      providers: [{ provide: APP_FILTER, useClass: ProblemDetailsFilter }],
    };
  }
}
