import { errorCatalog, isErrorCode, type ErrorCode } from '@echodump/contracts';

/** The request never reached the API (offline, DNS, server down). Not a catalog code. */
export const NETWORK_ERROR = 'NETWORK_ERROR';

export type ApiErrorCode = ErrorCode | typeof NETWORK_ERROR;

/** A failed API call. The UI translates `code`; it never shows server text. */
export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    readonly status?: number,
  ) {
    super(code);
    this.name = 'ApiError';
  }
}

export function isApiError(error: unknown, code?: ApiErrorCode): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.code === code);
}

/** Translation key under `errors.` for any error the UI may show. */
export function getErrorTranslationKey(error: unknown): string {
  if (!(error instanceof ApiError)) return 'internalError';
  if (error.code === NETWORK_ERROR) return 'networkError';
  return errorCatalog[error.code].i18nKey;
}

export function toApiErrorCode(value: unknown): ErrorCode {
  return isErrorCode(value) ? value : 'INTERNAL_ERROR';
}
