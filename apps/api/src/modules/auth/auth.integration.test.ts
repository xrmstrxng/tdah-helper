import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const password = 'correct horse battery staple';

function signUpBody(email: string) {
  return { email, password, name: 'Ana', timezone: 'America/Sao_Paulo', locale: 'pt-BR' };
}

interface SessionBody {
  sessionToken: string;
  accessToken: string;
}

describe('auth (Postgres)', () => {
  let harness: IntegrationApp;
  let ana: SessionBody;

  beforeAll(async () => {
    harness = await createIntegrationApp();
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('sign-up and sign-in', () => {
    it('signs up with 201 and returns a session and an access token', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/sign-up')
        .send(signUpBody('Ana@Example.com'));
      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        user: {
          email: 'ana@example.com',
          name: 'Ana',
          timezone: 'America/Sao_Paulo',
          locale: 'pt-BR',
        },
        sessionToken: expect.any(String) as string,
        accessToken: expect.stringMatching(/^ey/) as string,
      });
      ana = response.body as SessionBody;
    });

    it('rejects a duplicate email with 409 EMAIL_TAKEN', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/sign-up')
        .send(signUpBody('ana@example.com'));
      expect(response.status).toBe(409);
      expect(response.body).toMatchObject({ code: 'EMAIL_TAKEN' });
    });

    it('signs in with the right password', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/sign-in')
        .send({ email: 'ana@example.com', password });
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
    });

    it('rejects a wrong password with 401 INVALID_CREDENTIALS', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/sign-in')
        .send({ email: 'ana@example.com', password: 'wrong password!' });
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'INVALID_CREDENTIALS' });
    });

    it('answers an unknown email exactly like a wrong password', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/sign-in')
        .send({ email: 'nobody@example.com', password });
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'INVALID_CREDENTIALS' });
    });

    it('validates the body with VALIDATION_FAILED', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/sign-up')
        .send({ ...signUpBody('x@example.com'), password: 'short', timezone: 'Mars/Base' });
      expect(response.status).toBe(422);
      expect(response.body).toMatchObject({ code: 'VALIDATION_FAILED' });
      const paths = (response.body as { errors: { path: string }[] }).errors.map((e) => e.path);
      expect(paths).toEqual(expect.arrayContaining(['password', 'timezone']));
    });

    it('gives the new user the system collections (notes and collections rule 13)', async () => {
      const { rows } = await harness.app
        .get(Database)
        .pool.query<{ system_key: string; model: string; parent_key: string | null }>(
          `select c.system_key, c.model, p.system_key as parent_key
             from collections c
             join users u on u.id = c.user_id
             left join collections p on p.id = c.parent_id
            where u.email = 'ana@example.com'
            order by c.system_key`,
        );
      expect(rows).toEqual([
        { system_key: 'art', model: 'notes', parent_key: null },
        { system_key: 'grocery', model: 'checklist', parent_key: 'shopping' },
        { system_key: 'ideas', model: 'notes', parent_key: null },
        { system_key: 'inbox', model: 'notes', parent_key: null },
        { system_key: 'online', model: 'checklist', parent_key: 'shopping' },
        { system_key: 'shopping', model: 'checklist', parent_key: null },
      ]);
    });

    it('stores the password as an Argon2id hash', async () => {
      const { rows } = await harness.app
        .get(Database)
        .pool.query<{ password: string }>('select password from auth_accounts limit 1');
      expect(rows[0]?.password).toMatch(/^\$argon2id\$/);
    });
  });

  describe('protected routes', () => {
    it('return 401 UNAUTHENTICATED without a token', async () => {
      const response = await request(harness.server).get('/v1/me');
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'UNAUTHENTICATED' });
    });

    it('return 401 UNAUTHENTICATED for a forged token', async () => {
      const response = await request(harness.server)
        .get('/v1/me')
        .set('authorization', 'Bearer eyJhbGciOiJFZERTQSJ9.eyJzdWIiOiJ4In0.c2lnbmF0dXJl');
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'UNAUTHENTICATED' });
    });

    it('do not accept the session token as an access token', async () => {
      const response = await request(harness.server)
        .get('/v1/me')
        .set('authorization', `Bearer ${ana.sessionToken}`);
      expect(response.status).toBe(401);
    });

    it('GET /v1/me returns the signed-in user', async () => {
      const response = await request(harness.server)
        .get('/v1/me')
        .set('authorization', `Bearer ${ana.accessToken}`);
      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({ email: 'ana@example.com', locale: 'pt-BR' });
    });

    it('return 401 SESSION_EXPIRED once the access token is older than 15 minutes', async () => {
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 16 * 60 * 1000 });
      const response = await request(harness.server)
        .get('/v1/me')
        .set('authorization', `Bearer ${ana.accessToken}`);
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'SESSION_EXPIRED' });
    });

    it('keep health checks public', async () => {
      expect((await request(harness.server).get('/health/live')).status).toBe(200);
    });
  });

  describe('refresh and sign-out', () => {
    const minutes = (count: number) => count * 60 * 1000;

    it('refreshes an expired access token once with the session token', async () => {
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + minutes(16) });
      const refreshed = await request(harness.server)
        .post('/v1/auth/refresh')
        .send({ sessionToken: ana.sessionToken });
      expect(refreshed.status).toBe(200);
      const { accessToken } = refreshed.body as SessionBody;
      expect(accessToken).not.toBe(ana.accessToken);

      const me = await request(harness.server)
        .get('/v1/me')
        .set('authorization', `Bearer ${accessToken}`);
      expect(me.status).toBe(200);
    });

    it('rejects an unknown session token with SESSION_EXPIRED', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/refresh')
        .send({ sessionToken: 'not-a-session' });
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'SESSION_EXPIRED' });
    });

    it('rejects a session older than 7 days with SESSION_EXPIRED', async () => {
      const signIn = await request(harness.server)
        .post('/v1/auth/sign-in')
        .send({ email: 'ana@example.com', password });
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + minutes(8 * 24 * 60) });
      const response = await request(harness.server)
        .post('/v1/auth/refresh')
        .send({ sessionToken: (signIn.body as SessionBody).sessionToken });
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'SESSION_EXPIRED' });
    });

    it('signs out with 204, and the session can no longer refresh', async () => {
      const signOut = await request(harness.server)
        .post('/v1/auth/sign-out')
        .send({ sessionToken: ana.sessionToken });
      expect(signOut.status).toBe(204);

      const refresh = await request(harness.server)
        .post('/v1/auth/refresh')
        .send({ sessionToken: ana.sessionToken });
      expect(refresh.status).toBe(401);
      expect(refresh.body).toMatchObject({ code: 'SESSION_EXPIRED' });
    });

    it('treats signing out twice as success', async () => {
      const response = await request(harness.server)
        .post('/v1/auth/sign-out')
        .send({ sessionToken: ana.sessionToken });
      expect(response.status).toBe(204);
    });
  });

  // Runs last: by now the app has logged sign-ups, sign-ins, failures, refreshes and sign-outs.
  describe('logs', () => {
    it('were captured, with a traceId on request lines', () => {
      const requestLines = harness.logs.filter((line) => line.includes('"request completed"'));
      expect(requestLines.length).toBeGreaterThan(10);
      for (const line of requestLines) expect(line).toContain('"traceId"');
    });

    it('contain no passwords, tokens or authorization headers', () => {
      const allLogs = harness.logs.join('\n');
      expect(allLogs).not.toContain(password);
      expect(allLogs).not.toContain('wrong password!');
      expect(allLogs).not.toContain(ana.sessionToken);
      expect(allLogs).not.toContain(ana.accessToken);
      expect(allLogs.toLowerCase()).not.toContain('bearer ');
      expect(allLogs).not.toContain('$argon2id$');
    });
  });
});
