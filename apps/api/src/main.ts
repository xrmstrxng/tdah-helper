import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { parseEnv } from './shared/config/env.js';
import { Database } from './shared/db/database.js';
import { applyMigrations } from './shared/db/migrate.js';

async function bootstrap(): Promise<void> {
  const env = parseEnv(process.env);
  const app = await NestFactory.create(AppModule.register(env), { bufferLogs: true });
  configureApp(app, env);
  await applyMigrations(app.get(Database).db);
  await app.listen(env.PORT, '0.0.0.0');
}

await bootstrap();
