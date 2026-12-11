import { describe, expect, it } from 'vitest';
import {
  deleteAccountRequestSchema,
  signInRequestSchema,
  signUpRequestSchema,
  timezoneSchema,
} from './auth.js';

const validSignUp = {
  email: 'Ana@Example.com',
  password: 'correct horse battery',
  timezone: 'America/Sao_Paulo',
  locale: 'pt-BR',
  name: 'Ana',
};

describe('signUpRequestSchema', () => {
  it('lowercases the email and trims the name', () => {
    expect(signUpRequestSchema.parse({ ...validSignUp, name: '  Ana ' })).toMatchObject({
      email: 'ana@example.com',
      name: 'Ana',
    });
  });

  it('requires a name', () => {
    expect(signUpRequestSchema.safeParse({ ...validSignUp, name: '   ' }).success).toBe(false);
  });

  it('requires at least 8 characters of password', () => {
    expect(signUpRequestSchema.safeParse({ ...validSignUp, password: 'short' }).success).toBe(
      false,
    );
  });

  it('rejects an unsupported locale', () => {
    expect(signUpRequestSchema.safeParse({ ...validSignUp, locale: 'fr' }).success).toBe(false);
  });
});

describe('timezoneSchema', () => {
  it('accepts IANA zones and rejects anything else', () => {
    expect(timezoneSchema.safeParse('Europe/Lisbon').success).toBe(true);
    expect(timezoneSchema.safeParse('Mars/Olympus').success).toBe(false);
  });
});

describe('signInRequestSchema', () => {
  it('accepts any non-empty password so wrong ones fail the same way', () => {
    expect(signInRequestSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
  });
});
describe('deleteAccountRequestSchema', () => {
  it('needs the session token and a password, of any length', () => {
    expect(deleteAccountRequestSchema.safeParse({ sessionToken: 's', password: 'x' }).success).toBe(
      true,
    );
    expect(deleteAccountRequestSchema.safeParse({ sessionToken: 's', password: '' }).success).toBe(
      false,
    );
    expect(deleteAccountRequestSchema.safeParse({ password: 'x' }).success).toBe(false);
  });
});
