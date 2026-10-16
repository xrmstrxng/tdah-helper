import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const LIMIT = 3;

describe('auth rate limiting (Postgres)', () => {
  let harness: IntegrationApp;

  beforeAll(async () => {
    harness = await createIntegrationApp({ AUTH_RATE_LIMIT_PER_MINUTE: String(LIMIT) });
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  it(`returns 429 RATE_LIMITED with Retry-After after ${LIMIT} failed sign-ins`, async () => {
    const attempt = () =>
      request(harness.server)
        .post('/v1/auth/sign-in')
        .send({ email: 'ana@example.com', password: 'guess' });

    for (let i = 0; i < LIMIT; i++) expect((await attempt()).status).toBe(401);

    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.headers['content-type']).toMatch(/^application\/problem\+json/);
    expect(blocked.body).toMatchObject({ code: 'RATE_LIMITED', retryable: true });
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('counts sign-up separately from sign-in', async () => {
    const response = await request(harness.server).post('/v1/auth/sign-up').send({});
    expect(response.status).toBe(422);
  });

  it('does not limit refresh: every app start calls it, and it needs the session token', async () => {
    for (let i = 0; i <= LIMIT; i++) {
      const response = await request(harness.server)
        .post('/v1/auth/refresh')
        .send({ sessionToken: 'unknown' });
      expect(response.status).toBe(401);
    }
  });

  it('does not limit other routes', async () => {
    for (let i = 0; i <= LIMIT; i++) {
      expect((await request(harness.server).get('/health/live')).status).toBe(200);
    }
  });
});
