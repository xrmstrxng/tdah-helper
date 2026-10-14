import type { ZodType } from 'zod';
import { PROBLEM_JSON_CONTENT_TYPE } from '@echodump/contracts';

/** `content` for a JSON request body or response. */
export function jsonContent(schema: ZodType) {
  return { 'application/json': { schema } };
}

/** A documented error response; `description` names the catalog codes it can carry. */
export function problemResponse(problem: ZodType, description: string) {
  return { description, content: { [PROBLEM_JSON_CONTENT_TYPE]: { schema: problem } } };
}
