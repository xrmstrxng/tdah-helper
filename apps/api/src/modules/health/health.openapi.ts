import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import type { ZodType } from 'zod';
import { z } from 'zod';
import { PUBLIC_ROUTE } from '../../openapi/security.js';

const indicatorSchema = z.record(z.string(), z.object({ status: z.enum(['up', 'down']) }).loose());

const healthResultSchema = z.object({
  status: z.enum(['ok', 'error', 'shutting_down']),
  info: indicatorSchema.optional(),
  error: indicatorSchema.optional(),
  details: indicatorSchema,
});

export function registerHealthPaths(registry: OpenAPIRegistry, problem: ZodType): void {
  const healthResult = healthResultSchema.meta({ id: 'HealthResult' });

  registry.registerPath({
    method: 'get',
    path: '/health/live',
    tags: ['health'],
    ...PUBLIC_ROUTE,
    summary: 'Liveness: the process is serving HTTP',
    responses: {
      200: { description: 'Alive', content: { 'application/json': { schema: healthResult } } },
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/health/ready',
    tags: ['health'],
    ...PUBLIC_ROUTE,
    summary: 'Readiness: Postgres and object storage answer',
    responses: {
      200: { description: 'Ready', content: { 'application/json': { schema: healthResult } } },
      503: {
        description: 'A dependency is down (SERVICE_UNAVAILABLE)',
        content: { 'application/problem+json': { schema: problem } },
      },
    },
  });
}
