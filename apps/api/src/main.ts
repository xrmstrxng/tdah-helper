import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { parseEnv } from './shared/config/env.js';
import { Database } from './shared/db/database.js';
import { applyMigrations } from './shared/db/migrate.js';
import { Jobs } from './shared/jobs/jobs.js';

async function bootstrap(): Promise<void> {
  const env = parseEnv(process.env);
  const app = await NestFactory.create<NestExpressApplication>(AppModule.register(env), {
    bufferLogs: true,
  });
  configureApp(app, env);
  await applyMigrations(app.get(Database).db);
  await app.get(Jobs).start();
  await app.listen(env.PORT, '0.0.0.0');
}

await bootstrap();
