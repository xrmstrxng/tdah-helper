import {
  BadRequestException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AppError } from '@echodump/contracts';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { getCodeForHttpStatus, toProblemDetails } from './to-problem-details.js';

const context = { instance: '/v1/things', traceId: 'trace-1' };

describe('toProblemDetails', () => {
  it('maps an AppError with its catalog entry', () => {
    const problem = toProblemDetails(
      new AppError('EMAIL_TAKEN', { detail: 'Choose another email.' }),
      context,
    );
    expect(problem).toMatchObject({
      status: 409,
      code: 'EMAIL_TAKEN',
      detail: 'Choose another email.',
      retryable: false,
      instance: '/v1/things',
      traceId: 'trace-1',
    });
    expect(problem.type).toMatch(/#email-taken$/);
  });

  it('maps a ZodError to VALIDATION_FAILED with one entry per issue', () => {
    const result = z.object({ title: z.string() }).safeParse({ title: 1 });
    const problem = toProblemDetails(result.error, context);
    expect(problem.status).toBe(422);
    expect(problem.code).toBe('VALIDATION_FAILED');
    expect(problem.errors).toEqual([{ path: 'title', reason: expect.any(String) as string }]);
  });

  it('maps Nest HTTP exceptions by status', () => {
    expect(toProblemDetails(new NotFoundException(), context).code).toBe('RESOURCE_NOT_FOUND');
    expect(toProblemDetails(new BadRequestException(), context).code).toBe('MALFORMED_REQUEST');
    expect(toProblemDetails(new ServiceUnavailableException(), context).code).toBe(
      'SERVICE_UNAVAILABLE',
    );
  });

  it('maps an invalid JSON body to MALFORMED_REQUEST', () => {
    const parseError = Object.assign(new SyntaxError('Unexpected token'), {
      type: 'entity.parse.failed',
      status: 400,
    });
    expect(toProblemDetails(parseError, context).code).toBe('MALFORMED_REQUEST');
  });

  it('hides unknown errors behind INTERNAL_ERROR without details', () => {
    const problem = toProblemDetails(new Error('password=hunter2'), context);
    expect(problem.code).toBe('INTERNAL_ERROR');
    expect(problem.status).toBe(500);
    expect(JSON.stringify(problem)).not.toContain('hunter2');
  });

  it('omits detail and meta from server errors even when an AppError sets them', () => {
    const problem = toProblemDetails(
      new AppError('SERVICE_UNAVAILABLE', { detail: 'db host 10.0.0.3', meta: { host: 'x' } }),
      context,
    );
    expect(problem).not.toHaveProperty('detail');
    expect(problem).not.toHaveProperty('meta');
  });
});

describe('getCodeForHttpStatus', () => {
  it('falls back by status class', () => {
    expect(getCodeForHttpStatus(418)).toBe('MALFORMED_REQUEST');
    expect(getCodeForHttpStatus(502)).toBe('INTERNAL_ERROR');
  });
});
