import type { ErrorDefinition } from './error-definition.js';

export const notesErrors = {
  NOTE_NOT_FOUND: {
    status: 404,
    description: 'The note does not exist, was purged from Trash, or belongs to someone else.',
    i18nKey: 'noteNotFound',
    retryable: false,
  },
  NOTE_LINK_TO_SELF: {
    status: 422,
    description: 'A note cannot link to itself (notes and collections rule 17).',
    i18nKey: 'noteLinkToSelf',
    retryable: false,
  },
  COLLECTION_NOT_FOUND: {
    status: 404,
    description:
      'The collection does not exist, was purged from Trash, or belongs to someone else.',
    i18nKey: 'collectionNotFound',
    retryable: false,
  },
  COLLECTION_DEPTH_EXCEEDED: {
    status: 422,
    description: 'Collections nest at most 3 levels deep (notes and collections rule 9).',
    i18nKey: 'collectionDepthExceeded',
    retryable: false,
  },
  COLLECTION_CYCLE: {
    status: 422,
    description: 'A collection cannot be moved inside itself or one of its descendants (rule 10).',
    i18nKey: 'collectionCycle',
    retryable: false,
  },
  SYSTEM_COLLECTION_PROTECTED: {
    status: 409,
    description: 'System collections can be renamed but never deleted (rule 15).',
    i18nKey: 'systemCollectionProtected',
    retryable: false,
  },
  TAG_NAME_TAKEN: {
    status: 409,
    description: 'A tag with this name already exists, ignoring case and accents (people rule 15).',
    i18nKey: 'tagNameTaken',
    retryable: false,
  },
} as const satisfies Record<string, ErrorDefinition>;
