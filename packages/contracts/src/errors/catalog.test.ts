import { describe, expect, it } from 'vitest';
import { AppError } from './app-error.js';
import { errorCatalog, errorCodes, getErrorTypeUri, isErrorCode, toKebabCode } from './catalog.js';

describe('error catalog', () => {
  it('has an HTTP error status for every code', () => {
    for (const code of errorCodes) {
      const { status } = errorCatalog[code];
      expect(status, code).toBeGreaterThanOrEqual(400);
      expect(status, code).toBeLessThan(600);
    }
  });

  it('uses unique i18n keys', () => {
    const keys = errorCodes.map((code) => errorCatalog[code].i18nKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('uses SCREAMING_SNAKE_CASE codes', () => {
    for (const code of errorCodes) expect(code).toMatch(/^[A-Z]+(_[A-Z]+)*$/);
  });

  it('builds kebab case type URIs', () => {
    expect(toKebabCode('VALIDATION_FAILED')).toBe('validation-failed');
    expect(getErrorTypeUri('RESOURCE_NOT_FOUND')).toMatch(/#resource-not-found$/);
  });

  it('recognizes catalog codes only', () => {
    expect(isErrorCode('FORBIDDEN')).toBe(true);
    expect(isErrorCode('NOPE')).toBe(false);
    expect(isErrorCode('toString')).toBe(false);
  });
});

describe('AppError', () => {
  it('takes status and retryable from the catalog', () => {
    const error = new AppError('RATE_LIMITED', { meta: { retryAfterSeconds: 30 } });
    expect(error.status).toBe(429);
    expect(error.retryable).toBe(true);
    expect(error.meta).toEqual({ retryAfterSeconds: 30 });
  });

  it('keeps the cause for logging', () => {
    const cause = new Error('db down');
    expect(new AppError('SERVICE_UNAVAILABLE', { cause }).cause).toBe(cause);
  });
});
