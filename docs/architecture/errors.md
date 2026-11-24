# Errors

Decision: [ADR 0011](../adr/0011-error-catalog-rfc9457.md). Each error `type` URI points to an anchor in this file until the project has its own domain ([ADR 0023](../adr/0023-project-urls-before-a-domain.md)).

## Rules

1. Business code throws only **`AppError(code, { detail?, errors?, meta?, cause? })`** with a code from the catalog. Never `throw new Error()` in business code. (Boot code, such as invalid environment variables, may throw a plain `Error` because it never reaches a client.)
2. The **global error catalog** lives in [`packages/contracts/src/errors/`](../../packages/contracts/src/errors/), split by domain. Each entry has `status`, `description` (developer facing, English), `i18nKey` and `retryable`.
3. Every error leaves the API as **RFC 9457 Problem Details** with content type `application/problem+json`, produced by the global `ProblemDetailsFilter`.
4. The app **never shows server text**. It translates `code` through `errors.<i18nKey>` in the locale files. A request that never reaches the API (offline, server down) becomes the app-only code `NETWORK_ERROR`, translated as `errors.networkError`.
5. Adding an error means: catalog entry, English and Portuguese translations, and a test. The mobile test [`locales.test.ts`](../../apps/mobile/src/i18n/locales.test.ts) fails when a catalog key has no translation.
6. Codes are added only in the phase that needs them.

## Response shape

```json
{
  "type": "https://github.com/xrmstrxng/tdah-helper/blob/main/docs/architecture/errors.md#validation-failed",
  "title": "The request was parsed but failed validation. See errors[] for each problem.",
  "status": 422,
  "detail": "Optional safe detail (omitted for 5xx)",
  "instance": "/v1/sync/upload",
  "code": "VALIDATION_FAILED",
  "retryable": false,
  "traceId": "0192f5c4-7d1e-7b31-9a51-1d2c3e4f5a6b",
  "errors": [{ "path": "title", "reason": "Expected string, received number" }],
  "meta": {}
}
```

- `instance` is the request path without the query string.
- `detail` and `meta` are never included for 5xx responses.
- `traceId` equals the `x-request-id` response header and appears on every log line of that request.

## Mapping

| Thrown                           | Becomes                                                                                                                                                                                                                                         |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppError`                       | its catalog code                                                                                                                                                                                                                                |
| `ZodError`                       | `VALIDATION_FAILED` with one `errors[]` entry per issue                                                                                                                                                                                         |
| Nest `HttpException`             | by status: 400 `MALFORMED_REQUEST`, 401 `UNAUTHENTICATED`, 403 `FORBIDDEN`, 404 and 405 `RESOURCE_NOT_FOUND`, 422 `VALIDATION_FAILED`, 429 `RATE_LIMITED`, 503 `SERVICE_UNAVAILABLE`, other 4xx `MALFORMED_REQUEST`, other 5xx `INTERNAL_ERROR` |
| Body parser error (invalid JSON) | by its status (usually `MALFORMED_REQUEST`)                                                                                                                                                                                                     |
| Anything else                    | `INTERNAL_ERROR`, no detail                                                                                                                                                                                                                     |

5xx errors are logged at `error` level with the cause. 4xx are logged as short warnings (code and status only).

## Catalog

### General

| Code                                                  | Status | Retryable | Meaning                                                                             |
| ----------------------------------------------------- | ------ | --------- | ----------------------------------------------------------------------------------- |
| <a id="internal-error"></a>`INTERNAL_ERROR`           | 500    | yes       | Unexpected failure. Details are logged under the traceId, never returned.           |
| <a id="malformed-request"></a>`MALFORMED_REQUEST`     | 400    | no        | The body or parameters could not be parsed.                                         |
| <a id="validation-failed"></a>`VALIDATION_FAILED`     | 422    | no        | Parsed but invalid. See `errors[]`.                                                 |
| <a id="payload-too-large"></a>`PAYLOAD_TOO_LARGE`     | 413    | no        | The body or uploaded file is larger than the route allows (a recording over 10 MB). |
| <a id="resource-not-found"></a>`RESOURCE_NOT_FOUND`   | 404    | no        | The route or resource does not exist.                                               |
| <a id="rate-limited"></a>`RATE_LIMITED`               | 429    | yes       | Too many requests. Wait for `Retry-After`.                                          |
| <a id="service-unavailable"></a>`SERVICE_UNAVAILABLE` | 503    | yes       | A dependency (database, storage) is unavailable.                                    |

### Auth

| Code                                                  | Status | Retryable | Meaning                                                                        |
| ----------------------------------------------------- | ------ | --------- | ------------------------------------------------------------------------------ |
| <a id="unauthenticated"></a>`UNAUTHENTICATED`         | 401    | no        | The route requires authentication and no valid credentials were sent.          |
| <a id="session-expired"></a>`SESSION_EXPIRED`         | 401    | no        | The session expired. The client refreshes once, then asks the user to sign in. |
| <a id="forbidden"></a>`FORBIDDEN`                     | 403    | no        | Authenticated but not the owner of the resource.                               |
| <a id="email-taken"></a>`EMAIL_TAKEN`                 | 409    | no        | An account with this email already exists.                                     |
| <a id="invalid-credentials"></a>`INVALID_CREDENTIALS` | 401    | no        | Email or password is wrong; the response never says which.                     |

### Notes and collections

| Code                                                                  | Status | Retryable | Meaning                                                                           |
| --------------------------------------------------------------------- | ------ | --------- | --------------------------------------------------------------------------------- |
| <a id="note-not-found"></a>`NOTE_NOT_FOUND`                           | 404    | no        | The note does not exist, was purged from Trash, or belongs to someone else.       |
| <a id="collection-not-found"></a>`COLLECTION_NOT_FOUND`               | 404    | no        | The collection does not exist, was purged from Trash, or belongs to someone else. |
| <a id="note-link-to-self"></a>`NOTE_LINK_TO_SELF`                     | 422    | no        | A note cannot link to itself (notes and collections rule 17).                     |
| <a id="collection-depth-exceeded"></a>`COLLECTION_DEPTH_EXCEEDED`     | 422    | no        | Collections nest at most 3 levels deep (rule 9).                                  |
| <a id="collection-cycle"></a>`COLLECTION_CYCLE`                       | 422    | no        | A collection cannot move inside itself or one of its descendants (rule 10).       |
| <a id="system-collection-protected"></a>`SYSTEM_COLLECTION_PROTECTED` | 409    | no        | System collections can be renamed but never deleted (rule 15).                    |
| <a id="tag-name-taken"></a>`TAG_NAME_TAKEN`                           | 409    | no        | A tag with this name exists, ignoring case and accents (people and tags rule 15). |

### Scheduling

| Code                                                            | Status | Retryable | Meaning                                                              |
| --------------------------------------------------------------- | ------ | --------- | -------------------------------------------------------------------- |
| <a id="invalid-recurrence-rule"></a>`INVALID_RECURRENCE_RULE`   | 422    | no        | The repetition is not one the app offers (scheduling rules 5 and 6). |
| <a id="occurrence-not-in-series"></a>`OCCURRENCE_NOT_IN_SERIES` | 422    | no        | The event does not happen on that day (scheduling rule 11).          |

### Sync

| Code                                                        | Status | Retryable | Meaning                                                                   |
| ----------------------------------------------------------- | ------ | --------- | ------------------------------------------------------------------------- |
| <a id="sync-invalid-operation"></a>`SYNC_INVALID_OPERATION` | 422    | no        | An uploaded change targets an unknown table or cannot be applied as sent. |

### Attachments

| Code                                                        | Status | Retryable | Meaning                                                                                          |
| ----------------------------------------------------------- | ------ | --------- | ------------------------------------------------------------------------------------------------ |
| <a id="attachment-not-found"></a>`ATTACHMENT_NOT_FOUND`     | 404    | no        | The attachment does not exist, has no file yet, or belongs to someone else (attachments rule 5). |
| <a id="attachment-too-large"></a>`ATTACHMENT_TOO_LARGE`     | 413    | no        | The file is larger than 10 MB after compression (attachments rule 3).                            |
| <a id="unsupported-media-type"></a>`UNSUPPORTED_MEDIA_TYPE` | 415    | no        | Only JPEG, PNG, WebP and HEIC images can be attached (attachments rule 2).                       |

### Transcription

| Code                                                              | Status | Retryable | Meaning                                                                              |
| ----------------------------------------------------------------- | ------ | --------- | ------------------------------------------------------------------------------------ |
| <a id="transcription-unavailable"></a>`TRANSCRIPTION_UNAVAILABLE` | 503    | yes       | The Whisper service is not configured, unreachable or failed (voice capture rule 4). |

### Planned (added in the phase that needs them)

`SYNC_SCHEMA_OUTDATED` 426
