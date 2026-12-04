import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  authSessionSchema,
  deleteAccountRequestSchema,
  sessionTokenRequestSchema,
  signInRequestSchema,
  signUpRequestSchema,
} from '@recto/contracts';
import type { ZodType } from 'zod';
import { jsonContent, problemResponse } from '../../openapi/content.js';
import { PUBLIC_ROUTE } from '../../openapi/security.js';

export function registerAuthPaths(registry: OpenAPIRegistry, problem: ZodType): void {
  const session = jsonContent(authSessionSchema.meta({ id: 'AuthSession' }));
  const sessionTokenBody = {
    body: { content: jsonContent(sessionTokenRequestSchema.meta({ id: 'SessionTokenRequest' })) },
  };
  const common = { tags: ['auth'], ...PUBLIC_ROUTE };

  registry.registerPath({
    ...common,
    method: 'post',
    path: '/v1/auth/sign-up',
    summary: 'Create an account with email and password and start a session',
    request: { body: { content: jsonContent(signUpRequestSchema.meta({ id: 'SignUpRequest' })) } },
    responses: {
      201: { description: 'Account created', content: session },
      409: problemResponse(problem, 'EMAIL_TAKEN'),
      422: problemResponse(problem, 'VALIDATION_FAILED'),
      429: problemResponse(problem, 'RATE_LIMITED'),
    },
  });

  registry.registerPath({
    ...common,
    method: 'post',
    path: '/v1/auth/sign-in',
    summary: 'Start a session with email and password',
    request: { body: { content: jsonContent(signInRequestSchema.meta({ id: 'SignInRequest' })) } },
    responses: {
      200: { description: 'Signed in', content: session },
      401: problemResponse(problem, 'INVALID_CREDENTIALS'),
      422: problemResponse(problem, 'VALIDATION_FAILED'),
      429: problemResponse(problem, 'RATE_LIMITED'),
    },
  });

  registry.registerPath({
    ...common,
    method: 'post',
    path: '/v1/auth/refresh',
    summary: 'A new access token for a live session (call once after SESSION_EXPIRED)',
    request: sessionTokenBody,
    responses: {
      200: { description: 'Refreshed', content: session },
      401: problemResponse(problem, 'SESSION_EXPIRED: sign in again'),
    },
  });

  registry.registerPath({
    ...common,
    method: 'post',
    path: '/v1/auth/sign-out',
    summary: 'End the session. Succeeds even if it already ended.',
    request: sessionTokenBody,
    responses: { 204: { description: 'Signed out' } },
  });

  registry.registerPath({
    ...common,
    method: 'post',
    path: '/v1/auth/delete-account',
    summary:
      'Delete the account for good: every row, file and session. The password is typed again.',
    request: {
      body: {
        content: jsonContent(deleteAccountRequestSchema.meta({ id: 'DeleteAccountRequest' })),
      },
    },
    responses: {
      204: { description: 'Account deleted' },
      401: problemResponse(problem, 'INVALID_CREDENTIALS, or SESSION_EXPIRED'),
      422: problemResponse(problem, 'VALIDATION_FAILED'),
      429: problemResponse(problem, 'RATE_LIMITED'),
    },
  });

  registry.registerPath({
    ...common,
    method: 'get',
    path: '/v1/auth/jwks',
    summary: 'Public keys that verify access and sync tokens (JWKS)',
    responses: { 200: { description: 'JSON Web Key Set' } },
  });
}
