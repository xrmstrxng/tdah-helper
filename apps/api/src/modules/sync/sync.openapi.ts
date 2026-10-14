import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { syncCredentialsSchema } from '@echodump/contracts';
import type { ZodType } from 'zod';

export function registerSyncPaths(registry: OpenAPIRegistry, problem: ZodType): void {
  registry.registerPath({
    method: 'post',
    path: '/v1/sync/token',
    tags: ['sync'],
    summary: 'Credentials for the PowerSync connection: endpoint and a 15 minute token',
    responses: {
      200: {
        description: 'Credentials',
        content: {
          'application/json': { schema: syncCredentialsSchema.meta({ id: 'SyncCredentials' }) },
        },
      },
      401: {
        description: 'UNAUTHENTICATED or SESSION_EXPIRED',
        content: { 'application/problem+json': { schema: problem } },
      },
    },
  });
}
