import { OpenAPIRegistry, OpenApiGeneratorV31 } from '@asteasolutions/zod-to-openapi';
import { problemDetailsSchema } from '@echodump/contracts';
import { registerAuthPaths } from '../modules/auth/auth.openapi.js';
import { registerHealthPaths } from '../modules/health/health.openapi.js';

// The OpenAPI document is generated from the Zod schemas in contracts; nothing is declared twice.
// info.version is the API surface version (the /v1 prefix), not the package version, so a
// release does not make the committed openapi.json stale.
export function buildOpenApiDocument() {
  const registry = new OpenAPIRegistry();
  const problem = problemDetailsSchema.meta({ id: 'ProblemDetails' });

  registerHealthPaths(registry, problem);
  registerAuthPaths(registry, problem);

  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'EchoDump API',
      version: 'v1',
      description:
        'Every error is returned as application/problem+json (RFC 9457) with a stable `code`.',
      license: { name: 'AGPL-3.0-only', identifier: 'AGPL-3.0-only' },
    },
  });
}
