export { AppError, type AppErrorOptions } from './app-error.js';
export {
  ERROR_TYPE_BASE_URL,
  errorCatalog,
  errorCodes,
  getErrorTypeUri,
  isErrorCode,
  toKebabCode,
  type ErrorCode,
} from './catalog.js';
export type { ErrorDefinition } from './error-definition.js';
export {
  PROBLEM_JSON_CONTENT_TYPE,
  fieldErrorSchema,
  problemDetailsSchema,
  type FieldError,
  type ProblemDetails,
} from './problem-details.js';
