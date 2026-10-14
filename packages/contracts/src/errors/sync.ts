import type { ErrorDefinition } from './error-definition.js';

export const syncErrors = {
  SYNC_INVALID_OPERATION: {
    status: 422,
    description: 'An uploaded change targets an unknown table or cannot be applied as sent.',
    i18nKey: 'syncInvalidOperation',
    retryable: false,
  },
} as const satisfies Record<string, ErrorDefinition>;
