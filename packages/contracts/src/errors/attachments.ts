import type { ErrorDefinition } from './error-definition.js';

export const attachmentsErrors = {
  ATTACHMENT_NOT_FOUND: {
    status: 404,
    description: 'The attachment does not exist, has no file yet, or belongs to someone else.',
    i18nKey: 'attachmentNotFound',
    retryable: false,
  },
  ATTACHMENT_TOO_LARGE: {
    status: 413,
    description: 'The file is larger than 10 MB after compression (attachments rule 3).',
    i18nKey: 'attachmentTooLarge',
    retryable: false,
  },
  UNSUPPORTED_MEDIA_TYPE: {
    status: 415,
    description: 'Only JPEG, PNG, WebP and HEIC images can be attached (attachments rule 2).',
    i18nKey: 'unsupportedMediaType',
    retryable: false,
  },
} as const satisfies Record<string, ErrorDefinition>;
