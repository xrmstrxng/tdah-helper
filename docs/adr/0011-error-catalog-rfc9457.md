# 0011. Error catalog and RFC 9457 Problem Details

- Status: Accepted
- Date: 2026-10-14

## Context

The app must translate errors, the sync queue must know whether to retry, and errors must never leak internals.

## Options considered

- **A typed catalog in `contracts` and Problem Details responses** (chosen).
- Free-form error messages: untranslatable and inconsistent.
- Status codes only: not enough to decide retries or show precise messages.

## Decision

Codes with `status`, `description`, `i18nKey` and `retryable` in `contracts`. Business code throws `AppError(code)`. A global filter returns `application/problem+json` with `code`, `retryable` and `traceId`. See [errors](../architecture/errors.md).

## Consequences

- The app translates `code`; the sync queue reads `retryable`.
- Adding an error is a catalog entry, two translations and a test.
