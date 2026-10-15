import { AppError, errorCatalog, isErrorCode, type ErrorCode } from '@echodump/contracts';

/** The request never reached the API (offline, DNS, server down). Not a catalog code. */
export const NETWORK_ERROR = 'NETWORK_ERROR';

export type ApiErrorCode = ErrorCode | typeof NETWORK_ERROR;

type CatalogTranslationKey = (typeof errorCatalog)[ErrorCode]['i18nKey'];

/** A key of the locale files, so t() type checks it. */
export type ErrorTranslationKey = `errors.${CatalogTranslationKey | 'networkError'}`;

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

/** Translation key for any error the UI may show, from the API or from a rule on the device. */
export function getErrorTranslationKey(error: unknown): ErrorTranslationKey {
  if (error instanceof AppError) return `errors.${errorCatalog[error.code].i18nKey}`;
  if (!(error instanceof ApiError)) return 'errors.internalError';
  if (error.code === NETWORK_ERROR) return 'errors.networkError';
  return `errors.${errorCatalog[error.code].i18nKey}`;
}

export function toApiErrorCode(value: unknown): ErrorCode {
  return isErrorCode(value) ? value : 'INTERNAL_ERROR';
}
