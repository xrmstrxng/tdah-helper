import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { PgBoss } from 'pg-boss';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { ENV, type Env } from '../config/env.js';

interface ScheduledJob {
  name: string;
  /** Cron expression in UTC. */
  cron: string;
  run: () => Promise<void>;
}

/**
 * Background jobs on pg-boss, stored in the same Postgres (ADR 0007). Modules register
 * their jobs at startup; `start()` is called from main.ts after migrations, so tests that
 * never call it do not need a database for jobs.
 */
@Injectable()
export class Jobs implements OnApplicationShutdown {
  private readonly scheduled: ScheduledJob[] = [];
  private boss: PgBoss | undefined;

  constructor(
    @Inject(ENV) private readonly env: Env,
    @InjectPinoLogger(Jobs.name) private readonly logger: PinoLogger,
  ) {}

  register(job: ScheduledJob): void {
    this.scheduled.push(job);
  }

  async start(): Promise<void> {
    const boss = new PgBoss({ connectionString: this.env.DATABASE_URL, schema: 'pgboss' });
    boss.on('error', (error: unknown) => {
      this.logger.error({ err: error }, 'job runner error');
    });
    await boss.start();
    for (const job of this.scheduled) {
      await boss.createQueue(job.name);
      await boss.schedule(job.name, job.cron, null, { tz: 'UTC' });
      await boss.work(job.name, async () => {
        await job.run();
      });
    }
    this.boss = boss;
  }

  async onApplicationShutdown(): Promise<void> {
    await this.boss?.stop();
  }
}
