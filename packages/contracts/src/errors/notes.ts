import type { ErrorDefinition } from './error-definition.js';

export const notesErrors = {
  NOTE_NOT_FOUND: {
    status: 404,
    description: 'The note does not exist, was purged from Trash, or belongs to someone else.',
    i18nKey: 'noteNotFound',
    retryable: false,
  },
  COLLECTION_NOT_FOUND: {
    status: 404,
    description:
      'The collection does not exist, was purged from Trash, or belongs to someone else.',
    i18nKey: 'collectionNotFound',
    retryable: false,
  },
} as const satisfies Record<string, ErrorDefinition>;
