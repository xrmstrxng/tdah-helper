// Writes openapi.json so API changes show up in pull request diffs. CI fails when it is stale.
import { writeFileSync } from 'node:fs';
import { buildOpenApiDocument } from './build-openapi-document.js';

const document = buildOpenApiDocument();
writeFileSync(
  new URL('../../openapi.json', import.meta.url),
  `${JSON.stringify(document, null, 2)}\n`,
);
