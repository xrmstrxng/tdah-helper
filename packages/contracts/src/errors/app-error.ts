import { errorCatalog, type ErrorCode } from './catalog.js';
import type { FieldError } from './problem-details.js';

export interface AppErrorOptions {
  /** Safe, human readable detail for developers. Omitted from 5xx responses. */
  detail?: string;
  errors?: FieldError[];
  meta?: Record<string, unknown>;
  cause?: unknown;
}

/** The only error business code throws. Its code must exist in the catalog. */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly retryable: boolean;
  readonly detail: string | undefined;
  readonly errors: FieldError[] | undefined;
  readonly meta: Record<string, unknown> | undefined;

  constructor(code: ErrorCode, options: AppErrorOptions = {}) {
    const definition = errorCatalog[code];
    super(options.detail ?? definition.description, { cause: options.cause });
    this.name = 'AppError';
    this.code = code;
    this.status = definition.status;
    this.retryable = definition.retryable;
    this.detail = options.detail;
    this.errors = options.errors;
    this.meta = options.meta;
  }
}
