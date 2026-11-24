import { HttpException, HttpStatus } from '@nestjs/common';
import {
  AppError,
  errorCatalog,
  getErrorTypeUri,
  type ErrorCode,
  type FieldError,
  type ProblemDetails,
} from '@recto/contracts';
import { ZodError } from 'zod';

interface ResolvedError {
  code: ErrorCode;
  detail?: string | undefined;
  errors?: FieldError[] | undefined;
  meta?: Record<string, unknown> | undefined;
}

export interface ProblemContext {
  instance: string;
  traceId: string;
}

const codeByHttpStatus: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: 'MALFORMED_REQUEST',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHENTICATED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'RESOURCE_NOT_FOUND',
  [HttpStatus.METHOD_NOT_ALLOWED]: 'RESOURCE_NOT_FOUND',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'PAYLOAD_TOO_LARGE',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'VALIDATION_FAILED',
  [HttpStatus.TOO_MANY_REQUESTS]: 'RATE_LIMITED',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'SERVICE_UNAVAILABLE',
};

export function getCodeForHttpStatus(status: number): ErrorCode {
  return codeByHttpStatus[status] ?? (status >= 500 ? 'INTERNAL_ERROR' : 'MALFORMED_REQUEST');
}

/** Express body parser failures (invalid JSON) carry a numeric status and a string type. */
function isBodyParserError(error: unknown): error is { status: number } {
  return (
    error instanceof Error &&
    'type' in error &&
    typeof error.type === 'string' &&
    'status' in error &&
    typeof error.status === 'number'
  );
}

function resolveError(exception: unknown): ResolvedError {
  if (exception instanceof AppError) {
    return {
      code: exception.code,
      detail: exception.detail,
      errors: exception.errors,
      meta: exception.meta,
    };
  }
  if (exception instanceof ZodError) {
    const errors = exception.issues.map((issue) => ({
      path: issue.path.map(String).join('.'),
      reason: issue.message,
    }));
    return { code: 'VALIDATION_FAILED', errors };
  }
  if (exception instanceof HttpException) {
    return { code: getCodeForHttpStatus(exception.getStatus()) };
  }
  if (isBodyParserError(exception)) return { code: getCodeForHttpStatus(exception.status) };
  return { code: 'INTERNAL_ERROR' };
}

/** Turns any thrown value into an RFC 9457 body. Server errors never expose details. */
export function toProblemDetails(exception: unknown, context: ProblemContext): ProblemDetails {
  const { code, detail, errors, meta } = resolveError(exception);
  const definition = errorCatalog[code];
  const isServerError = definition.status >= 500;
  return {
    type: getErrorTypeUri(code),
    title: definition.description,
    status: definition.status,
    ...(detail !== undefined && !isServerError && { detail }),
    instance: context.instance,
    code,
    retryable: definition.retryable,
    traceId: context.traceId,
    ...(errors !== undefined && { errors }),
    ...(meta !== undefined && !isServerError && { meta }),
  };
}
