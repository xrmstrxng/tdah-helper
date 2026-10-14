import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { meSchema } from '@echodump/contracts';
import type { ZodType } from 'zod';

export function registerMePaths(registry: OpenAPIRegistry, problem: ZodType): void {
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
      401: {
        description: 'UNAUTHENTICATED, or SESSION_EXPIRED when the access token expired',
        content: { 'application/problem+json': { schema: problem } },
      },
    },
  });
}
