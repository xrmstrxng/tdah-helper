import { OpenAPIRegistry, OpenApiGeneratorV31 } from '@asteasolutions/zod-to-openapi';
import { problemDetailsSchema } from '@recto/contracts';
import { ACCESS_TOKEN_SCHEME } from './security.js';
import { registerAttachmentPaths } from '../modules/attachments/attachments.openapi.js';
import { registerAuthPaths } from '../modules/auth/auth.openapi.js';
import { registerMePaths } from '../modules/auth/me.openapi.js';
import { registerHealthPaths } from '../modules/health/health.openapi.js';
import { registerSyncPaths } from '../modules/sync/sync.openapi.js';
import { registerTranscriptionPaths } from '../modules/transcription/transcription.openapi.js';

// The OpenAPI document is generated from the Zod schemas in contracts; nothing is declared twice.
// info.version is the API surface version (the /v1 prefix), not the package version, so a
// release does not make the committed openapi.json stale.
export function buildOpenApiDocument() {
  const registry = new OpenAPIRegistry();
  const problem = problemDetailsSchema.meta({ id: 'ProblemDetails' });
  // Every route needs this unless its registration sets `security: []` (public routes).
  registry.registerComponent('securitySchemes', ACCESS_TOKEN_SCHEME, {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'Access token from sign-up, sign-in or refresh. Valid for 15 minutes.',
  });

  registerHealthPaths(registry, problem);
  registerAuthPaths(registry, problem);
  registerMePaths(registry, problem);
  registerSyncPaths(registry, problem);
  registerAttachmentPaths(registry, problem);
  registerTranscriptionPaths(registry, problem);

  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: '3.1.0',
    security: [{ [ACCESS_TOKEN_SCHEME]: [] }],
    info: {
      title: 'rec.to API',
      version: 'v1',
      description:
        'Every error is returned as application/problem+json (RFC 9457) with a stable `code`.',
      license: { name: 'AGPL-3.0-only', identifier: 'AGPL-3.0-only' },
    },
  });
}
