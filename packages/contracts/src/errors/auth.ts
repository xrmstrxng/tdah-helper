import type { ErrorDefinition } from './error-definition.js';

export const authErrors = {
  UNAUTHENTICATED: {
    status: 401,
    description: 'The route requires authentication and no valid credentials were sent.',
    i18nKey: 'unauthenticated',
    retryable: false,
  },
  SESSION_EXPIRED: {
    status: 401,
    description: 'The session expired. The client refreshes once, then asks the user to sign in.',
    i18nKey: 'sessionExpired',
    retryable: false,
  },
  FORBIDDEN: {
    status: 403,
    description: 'The caller is authenticated but does not own the resource.',
    i18nKey: 'forbidden',
    retryable: false,
  },
  EMAIL_TAKEN: {
    status: 409,
    description: 'An account with this email already exists.',
    i18nKey: 'emailTaken',
    retryable: false,
  },
  INVALID_CREDENTIALS: {
    status: 401,
    description: 'Email or password is wrong. The response never says which one.',
    i18nKey: 'invalidCredentials',
    retryable: false,
  },
} as const satisfies Record<string, ErrorDefinition>;
