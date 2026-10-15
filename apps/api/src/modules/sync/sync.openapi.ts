import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  syncCredentialsSchema,
  syncUploadRequestSchema,
  syncUploadResponseSchema,
} from '@echodump/contracts';
import { jsonContent, problemResponse } from '../../openapi/content.js';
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

  registry.registerPath({
    method: 'post',
    path: '/v1/sync/upload',
    tags: ['sync'],
    summary: 'Apply device changes (at most 100); each one is applied or rejected on its own',
    request: {
      body: { content: jsonContent(syncUploadRequestSchema.meta({ id: 'SyncUploadRequest' })) },
    },
    responses: {
      200: {
        description:
          'Per change result. A rejected change carries a non retryable catalog code (for example VALIDATION_FAILED, FORBIDDEN, COLLECTION_CYCLE or TAG_NAME_TAKEN) and must not be retried.',
        content: jsonContent(syncUploadResponseSchema.meta({ id: 'SyncUploadResponse' })),
      },
      401: problemResponse(problem, 'UNAUTHENTICATED or SESSION_EXPIRED'),
      422: problemResponse(problem, 'VALIDATION_FAILED: the batch itself is malformed'),
    },
  });
}
