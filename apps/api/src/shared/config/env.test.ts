import { describe, expect, it } from 'vitest';
import { parseEnv } from './env.js';

const validEnv = {
  DATABASE_URL: 'postgres://echodump:echodump@localhost:5432/echodump',
  S3_ENDPOINT: 'http://localhost:8333',
  S3_BUCKET: 'echodump',
  S3_ACCESS_KEY_ID: 'storage',
  S3_SECRET_ACCESS_KEY: 'storage-secret',
  BETTER_AUTH_SECRET: 'a-secret-that-is-at-least-32-characters-long',
};

describe('parseEnv', () => {
  it('applies defaults', () => {
    const env = parseEnv(validEnv);
    expect(env.PORT).toBe(3000);
    expect(env.NODE_ENV).toBe('development');
    expect(env.CORS_ORIGINS).toEqual([]);
    expect(env.S3_FORCE_PATH_STYLE).toBe(true);
  });

  it('enables API docs by default only in development', () => {
    expect(parseEnv(validEnv).API_DOCS_ENABLED).toBe(true);
    expect(parseEnv({ ...validEnv, NODE_ENV: 'production' }).API_DOCS_ENABLED).toBe(false);
    expect(
      parseEnv({ ...validEnv, NODE_ENV: 'production', API_DOCS_ENABLED: 'true' }).API_DOCS_ENABLED,
    ).toBe(true);
  });

  it('splits CORS origins', () => {
    const env = parseEnv({ ...validEnv, CORS_ORIGINS: 'http://a.test, http://b.test,' });
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('fails fast naming the missing variable', () => {
    const { DATABASE_URL: _omitted, ...withoutDatabase } = validEnv;
    expect(() => parseEnv(withoutDatabase)).toThrow(/DATABASE_URL/);
  });

  it('requires a long auth secret', () => {
    expect(() => parseEnv({ ...validEnv, BETTER_AUTH_SECRET: 'short' })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
  });

  it('rejects a database URL that is not Postgres', () => {
    expect(() => parseEnv({ ...validEnv, DATABASE_URL: 'mysql://localhost/db' })).toThrow(
      /DATABASE_URL/,
    );
  });
});
