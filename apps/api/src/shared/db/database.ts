import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import pg from 'pg';
import { ENV, type Env } from '../config/env.js';

/** Owns the Postgres connection pool. Drizzle is added on top in the phase that needs tables. */
@Injectable()
export class Database implements OnApplicationShutdown {
  readonly pool: pg.Pool;

  constructor(@Inject(ENV) env: Env) {
    // The pool connects lazily, so the API boots even when Postgres is still starting.
    this.pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 10 });
  }

  async ping(): Promise<void> {
    await this.pool.query('SELECT 1');
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
