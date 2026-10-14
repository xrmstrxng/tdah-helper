import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  authSessionSchema,
  meSchema,
  signInRequestSchema,
  signUpRequestSchema,
} from '@echodump/contracts';
import type { ZodType } from 'zod';
import { PUBLIC_ROUTE } from '../../openapi/security.js';

export function registerAuthPaths(registry: OpenAPIRegistry, problem: ZodType): void {
  const session = authSessionSchema.meta({ id: 'AuthSession' });
  const problemResponse = (description: string) => ({
    description,
    content: { 'application/problem+json': { schema: problem } },
  });

  registry.registerPath({
    method: 'post',
    path: '/v1/auth/sign-up',
    tags: ['auth'],
    ...PUBLIC_ROUTE,
    summary: 'Create an account with email and password and start a session',
    request: {
      body: {
        content: {
          'application/json': { schema: signUpRequestSchema.meta({ id: 'SignUpRequest' }) },
        },
      },
    },
    responses: {
      201: { description: 'Account created', content: { 'application/json': { schema: session } } },
      409: problemResponse('EMAIL_TAKEN'),
      422: problemResponse('VALIDATION_FAILED'),
      429: problemResponse('RATE_LIMITED'),
    },
  });

  registry.registerPath({
    method: 'post',
    path: '/v1/auth/sign-in',
    tags: ['auth'],
    ...PUBLIC_ROUTE,
    summary: 'Start a session with email and password',
    request: {
      body: {
        content: {
          'application/json': { schema: signInRequestSchema.meta({ id: 'SignInRequest' }) },
        },
      },
    },
    responses: {
      200: { description: 'Signed in', content: { 'application/json': { schema: session } } },
      401: problemResponse('INVALID_CREDENTIALS'),
      422: problemResponse('VALIDATION_FAILED'),
      429: problemResponse('RATE_LIMITED'),
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/v1/me',
    tags: ['account'],
    summary: 'The signed-in user',
    responses: {
      200: {
        description: 'The user',
        content: { 'application/json': { schema: meSchema.meta({ id: 'Me' }) } },
      },
      401: problemResponse('UNAUTHENTICATED, or SESSION_EXPIRED when the access token expired'),
    },
  });
}
