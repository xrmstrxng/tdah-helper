import type { ErrorDefinition } from './error-definition.js';

export const generalErrors = {
  INTERNAL_ERROR: {
    status: 500,
    description: 'Unexpected server failure. Details are logged under the traceId, never returned.',
    i18nKey: 'internalError',
    retryable: true,
  },
  MALFORMED_REQUEST: {
    status: 400,
    description: 'The request body or parameters could not be parsed.',
    i18nKey: 'malformedRequest',
    retryable: false,
  },
  VALIDATION_FAILED: {
    status: 422,
    description: 'The request was parsed but failed validation. See errors[] for each problem.',
    i18nKey: 'validationFailed',
    retryable: false,
  },
  RESOURCE_NOT_FOUND: {
    status: 404,
    description: 'The route or resource does not exist.',
    i18nKey: 'resourceNotFound',
    retryable: false,
  },
  RATE_LIMITED: {
    status: 429,
    description: 'Too many requests. Wait for the Retry-After header before trying again.',
    i18nKey: 'rateLimited',
    retryable: true,
  },
  PAYLOAD_TOO_LARGE: {
    status: 413,
    description: 'The request body or uploaded file is larger than the route allows.',
    i18nKey: 'payloadTooLarge',
    retryable: false,
  },
  SERVICE_UNAVAILABLE: {
    status: 503,
    description: 'A dependency (database, storage) is unavailable. Try again later.',
    i18nKey: 'serviceUnavailable',
    retryable: true,
  },
} as const satisfies Record<string, ErrorDefinition>;
