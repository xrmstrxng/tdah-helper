import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const password = 'correct horse battery staple';

function signUpBody(email: string) {
  return { email, password, name: 'Ana', timezone: 'America/Sao_Paulo', locale: 'pt-BR' };
}

describe('auth (Postgres)', () => {
  let it_: IntegrationApp;

  beforeAll(async () => {
    it_ = await createIntegrationApp();
  }, 180_000);

  afterAll(async () => {
    await it_.close();
  });

  it('signs up with 201 and returns a session and an access token', async () => {
    const response = await request(it_.server)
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
  });

  it('rejects a duplicate email with 409 EMAIL_TAKEN', async () => {
    const response = await request(it_.server)
      .post('/v1/auth/sign-up')
      .send(signUpBody('ana@example.com'));
    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ code: 'EMAIL_TAKEN' });
  });

  it('signs in with the right password', async () => {
    const response = await request(it_.server)
      .post('/v1/auth/sign-in')
      .send({ email: 'ana@example.com', password });
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('accessToken');
  });

  it('rejects a wrong password with 401 INVALID_CREDENTIALS', async () => {
    const response = await request(it_.server)
      .post('/v1/auth/sign-in')
      .send({ email: 'ana@example.com', password: 'wrong password!' });
    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ code: 'INVALID_CREDENTIALS' });
  });

  it('answers an unknown email exactly like a wrong password', async () => {
    const response = await request(it_.server)
      .post('/v1/auth/sign-in')
      .send({ email: 'nobody@example.com', password });
    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ code: 'INVALID_CREDENTIALS' });
  });

  it('validates the body with VALIDATION_FAILED', async () => {
    const response = await request(it_.server)
      .post('/v1/auth/sign-up')
      .send({ ...signUpBody('x@example.com'), password: 'short', timezone: 'Mars/Base' });
    expect(response.status).toBe(422);
    expect(response.body).toMatchObject({ code: 'VALIDATION_FAILED' });
    expect((response.body as { errors: { path: string }[] }).errors.map((e) => e.path)).toEqual(
      expect.arrayContaining(['password', 'timezone']),
    );
  });

  it('stores the password as an Argon2id hash', async () => {
    const { rows } = await it_.app
      .get((await import('../../shared/db/database.js')).Database)
      .pool.query<{ password: string }>('select password from auth_accounts limit 1');
    expect(rows[0]?.password).toMatch(/^\$argon2id\$/);
  });
});
