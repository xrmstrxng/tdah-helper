import { attachmentsErrors } from './attachments.js';
import { authErrors } from './auth.js';
import { generalErrors } from './general.js';
import { notesErrors } from './notes.js';
import { schedulingErrors } from './scheduling.js';
import { syncErrors } from './sync.js';
import { transcriptionErrors } from './transcription.js';

export const errorCatalog = {
  ...generalErrors,
  ...authErrors,
  ...notesErrors,
  ...schedulingErrors,
  ...syncErrors,
  ...attachmentsErrors,
  ...transcriptionErrors,
} as const;

export type ErrorCode = keyof typeof errorCatalog;

export const errorCodes = Object.keys(errorCatalog) as ErrorCode[];

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && Object.hasOwn(errorCatalog, value);
}

/** `VALIDATION_FAILED` becomes `validation-failed`. */
export function toKebabCode(code: ErrorCode): string {
  return code.toLowerCase().replaceAll('_', '-');
}

// Points at the docs until the project has its own domain (see ADR 0023).
export const ERROR_TYPE_BASE_URL =
  'https://github.com/xrmstrxng/tdah-helper/blob/main/docs/architecture/errors.md#';

export function getErrorTypeUri(code: ErrorCode): string {
  return `${ERROR_TYPE_BASE_URL}${toKebabCode(code)}`;
}
