import { fileURLToPath } from 'node:url';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';

const INIT_SCRIPT = fileURLToPath(
  new URL('../../../../infra/postgres/init/01-extensions.sql', import.meta.url),
);

/** Integration tests run against the same Postgres image and extensions as docker compose. */
export function startPostgres(): Promise<StartedPostgreSqlContainer> {
  return new PostgreSqlContainer('postgres:18-alpine')
    .withCopyFilesToContainer([
      { source: INIT_SCRIPT, target: '/docker-entrypoint-initdb.d/01-extensions.sql' },
    ])
    .start();
}
