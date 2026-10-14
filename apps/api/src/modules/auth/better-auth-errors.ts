import { AppError, type ErrorCode } from '@echodump/contracts';
import { APIError } from 'better-auth';

// Better Auth error codes we expect, translated to the catalog. Anything else is a bug and
// surfaces as INTERNAL_ERROR with the original error kept as the cause.
const codeByBetterAuthCode: Partial<Record<string, ErrorCode>> = {
  USER_ALREADY_EXISTS: 'EMAIL_TAKEN',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'EMAIL_TAKEN',
  INVALID_EMAIL_OR_PASSWORD: 'INVALID_CREDENTIALS',
  INVALID_EMAIL: 'VALIDATION_FAILED',
  INVALID_PASSWORD: 'INVALID_CREDENTIALS',
  PASSWORD_TOO_SHORT: 'VALIDATION_FAILED',
  PASSWORD_TOO_LONG: 'VALIDATION_FAILED',
};

export function getCodeForBetterAuthError(error: APIError): ErrorCode {
  const betterAuthCode = typeof error.body?.code === 'string' ? error.body.code : undefined;
  const mapped = betterAuthCode ? codeByBetterAuthCode[betterAuthCode] : undefined;
  if (mapped) return mapped;
  // A missing or expired session on refresh or token issuance.
  return error.statusCode === 401 ? 'SESSION_EXPIRED' : 'INTERNAL_ERROR';
}

/** Runs a Better Auth call and rethrows its errors as AppError with a catalog code. */
export async function callBetterAuth<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (error instanceof APIError) {
      throw new AppError(getCodeForBetterAuthError(error), { cause: error });
    }
    throw error;
  }
}
