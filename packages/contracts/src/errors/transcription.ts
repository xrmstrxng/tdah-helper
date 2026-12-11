import type { ErrorDefinition } from './error-definition.js';

export const transcriptionErrors = {
  TRANSCRIPTION_UNAVAILABLE: {
    status: 503,
    description:
      'The transcription service is not configured, unreachable or failed. Type or dictate instead.',
    i18nKey: 'transcriptionUnavailable',
    retryable: true,
  },
} as const satisfies Record<string, ErrorDefinition>;
