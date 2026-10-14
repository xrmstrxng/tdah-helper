import type { SyncCredentials } from '@echodump/contracts';
import { createLocalJWKSet, decodeProtectedHeader, jwtVerify, type JSONWebKeySet } from 'jose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

describe('sync (Postgres)', () => {
  let harness: IntegrationApp;
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    harness = await createIntegrationApp({ POWERSYNC_URL: 'http://sync.example.test' });
    const response = await request(harness.server).post('/v1/auth/sign-up').send({
      name: 'Ana',
      email: 'ana@example.com',
      password: 'correct horse battery',
      timezone: 'America/Sao_Paulo',
      locale: 'pt-BR',
    });
    const body = response.body as { accessToken: string; user: { id: string } };
    accessToken = body.accessToken;
    userId = body.user.id;
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  async function fetchCredentials(): Promise<SyncCredentials> {
    const response = await request(harness.server)
      .post('/v1/sync/token')
      .set('authorization', `Bearer ${accessToken}`);
    expect(response.status).toBe(200);
    return response.body as SyncCredentials;
  }

  it('requires an access token', async () => {
    expect((await request(harness.server).post('/v1/sync/token')).status).toBe(401);
  });

  it('returns the PowerSync endpoint and a token PowerSync can verify with the public JWKS', async () => {
    const credentials = await fetchCredentials();
    expect(credentials.endpoint).toBe('http://sync.example.test');

    const jwks = await request(harness.server).get('/v1/auth/jwks');
    expect(jwks.status).toBe(200);
    const { payload } = await jwtVerify(
      credentials.token,
      createLocalJWKSet(jwks.body as JSONWebKeySet),
      { audience: 'powersync' },
    );
    expect(payload.sub).toBe(userId);
    // PowerSync rejects tokens without iat or with a lifetime over 60 minutes.
    expect(payload.iat).toEqual(expect.any(Number));
    expect((payload.exp ?? 0) - (payload.iat ?? 0)).toBeLessThanOrEqual(60 * 60);
    expect(decodeProtectedHeader(credentials.token).kid).toEqual(expect.any(String));
  });

  it('cannot be used as an access token for the API', async () => {
    const { token } = await fetchCredentials();
    const response = await request(harness.server)
      .get('/v1/me')
      .set('authorization', `Bearer ${token}`);
    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ code: 'UNAUTHENTICATED' });
  });
});
