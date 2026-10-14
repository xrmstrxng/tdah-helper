import { z } from 'zod';

export const fieldErrorSchema = z.object({
  path: z.string(),
  reason: z.string(),
});

export type FieldError = z.infer<typeof fieldErrorSchema>;

/** RFC 9457 Problem Details plus EchoDump extension members. */
export const problemDetailsSchema = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  instance: z.string(),
  code: z.string(),
  retryable: z.boolean(),
  traceId: z.string(),
  errors: z.array(fieldErrorSchema).optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
});

export type ProblemDetails = z.infer<typeof problemDetailsSchema>;

export const PROBLEM_JSON_CONTENT_TYPE = 'application/problem+json';
