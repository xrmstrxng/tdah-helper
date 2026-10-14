import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { parseEnv } from './shared/config/env.js';
import { Database } from './shared/db/database.js';
import { ObjectStorage } from './shared/storage/object-storage.js';

// HTTP pipeline test with fake dependencies. Postgres backed tests use Testcontainers (Phase 1).
const env = parseEnv({
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  API_DOCS_ENABLED: 'true',
  DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
  S3_ENDPOINT: 'http://localhost:8333',
  S3_BUCKET: 'echodump',
  S3_ACCESS_KEY_ID: 'key',
  S3_SECRET_ACCESS_KEY: 'secret',
});

const fakeDatabase = {
  isUp: true,
  ping: () => (fakeDatabase.isUp ? Promise.resolve() : Promise.reject(new Error('down'))),
};
const fakeStorage = { ping: () => Promise.resolve() };

describe('API HTTP pipeline', () => {
  let app: INestApplication;
  let server: Parameters<typeof request>[0];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(env)] })
      .overrideProvider(Database)
      .useValue(fakeDatabase)
      .overrideProvider(ObjectStorage)
      .useValue(fakeStorage)
      .compile();
    app = moduleRef.createNestApplication({ bufferLogs: true });
    configureApp(app, env);
    await app.init();
    server = app.getHttpServer() as typeof server;
  });

  afterAll(async () => {
    await app.close();
  });

  it('answers liveness', async () => {
    const response = await request(server).get('/health/live');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: 'ok' });
  });

  it('answers readiness when dependencies are up', async () => {
    const response = await request(server).get('/health/ready');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ details: { postgres: { status: 'up' } } });
  });

  it('returns SERVICE_UNAVAILABLE as Problem Details when Postgres is down', async () => {
    fakeDatabase.isUp = false;
    const response = await request(server).get('/health/ready');
    fakeDatabase.isUp = true;
    expect(response.status).toBe(503);
    expect(response.headers['content-type']).toMatch(/^application\/problem\+json/);
    expect(response.body).toMatchObject({ code: 'SERVICE_UNAVAILABLE', retryable: true });
  });

  it('returns RESOURCE_NOT_FOUND with a traceId for an unknown route', async () => {
    const response = await request(server).get('/v1/nope?token=secret');
    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/^application\/problem\+json/);
    expect(response.body).toMatchObject({
      code: 'RESOURCE_NOT_FOUND',
      status: 404,
      instance: '/v1/nope',
      traceId: expect.any(String) as string,
    });
    expect(response.headers['x-request-id']).toBe((response.body as { traceId: string }).traceId);
  });

  it('reuses a safe incoming x-request-id as the traceId', async () => {
    const response = await request(server).get('/v1/nope').set('x-request-id', 'abc-123');
    expect(response.body).toMatchObject({ traceId: 'abc-123' });
  });

  it('serves the OpenAPI document and the docs page', async () => {
    const spec = await request(server).get('/openapi.json');
    expect(spec.status).toBe(200);
    expect(spec.body).toHaveProperty(['paths', '/health/ready']);
    const docs = await request(server).get('/docs');
    expect(docs.status).toBe(200);
    expect(docs.text).toContain('<div id="app">');
  });

  it('sets security headers', async () => {
    const response = await request(server).get('/health/live');
    expect(response.headers).toHaveProperty('x-content-type-options', 'nosniff');
  });
});
