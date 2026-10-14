import { RequestMethod } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { apiReference } from '@scalar/nestjs-api-reference';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import type { Env } from './shared/config/env.js';
import { assignRequestId } from './shared/logging/request-id.js';
import { buildOpenApiDocument } from './openapi/build-openapi-document.js';

// The docs page loads Scalar from its CDN, so only /docs gets a relaxed CSP.
const docsContentSecurityPolicy = helmet({
  contentSecurityPolicy: {
    directives: {
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        'https://cdn.jsdelivr.net',
        'https://fonts.scalar.com',
      ],
      fontSrc: ["'self'", 'data:', 'https://fonts.scalar.com', 'https://cdn.jsdelivr.net'],
      connectSrc: ["'self'", 'https://cdn.jsdelivr.net'],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
});

function mountApiDocs(app: NestExpressApplication): void {
  const document = buildOpenApiDocument();
  app.use('/openapi.json', (_req: unknown, res: { json: (body: unknown) => void }) => {
    res.json(document);
  });
  app.use('/docs', docsContentSecurityPolicy, apiReference({ content: document }));
}

/** HTTP setup shared by main.ts and the tests, so tests exercise the real pipeline. */
export function configureApp(app: NestExpressApplication, env: Env): void {
  app.useLogger(app.get(Logger));
  if (env.TRUST_PROXY) app.set('trust proxy', 1);
  app.use(assignRequestId);
  // A sync upload carries up to 100 changes of up to 100 KB of note text each.
  app.useBodyParser('json', { limit: '12mb' });
  app.use(helmet());
  app.enableCors({ origin: env.CORS_ORIGINS, exposedHeaders: ['x-request-id', 'retry-after'] });
  app.setGlobalPrefix('v1', {
    exclude: [
      { path: 'health/live', method: RequestMethod.GET },
      { path: 'health/ready', method: RequestMethod.GET },
    ],
  });
  if (env.API_DOCS_ENABLED) mountApiDocs(app);
  app.enableShutdownHooks();
}
