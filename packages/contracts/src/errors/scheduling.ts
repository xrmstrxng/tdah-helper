import type { ErrorDefinition } from './error-definition.js';

export const schedulingErrors = {
  INVALID_RECURRENCE_RULE: {
    status: 422,
    description: 'The repetition rule is not one the app supports (scheduling rules 5 and 6).',
    i18nKey: 'invalidRecurrenceRule',
    retryable: false,
  },
  OCCURRENCE_NOT_IN_SERIES: {
    status: 422,
    description: 'The event does not happen on that day (scheduling rule 11).',
    i18nKey: 'occurrenceNotInSeries',
    retryable: false,
  },
} as const satisfies Record<string, ErrorDefinition>;
