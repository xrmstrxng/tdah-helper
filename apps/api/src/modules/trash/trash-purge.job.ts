import { Injectable, type OnModuleInit } from '@nestjs/common';
import { Jobs } from '../../shared/jobs/jobs.js';
import { TrashService } from './trash.service.js';

export const TRASH_PURGE_JOB = 'trash-purge';

/** Schedules the Trash purge daily at 03:00 UTC, a quiet hour in the Americas and Europe. */
@Injectable()
export class TrashPurgeJob implements OnModuleInit {
  constructor(
    private readonly jobs: Jobs,
    private readonly trash: TrashService,
  ) {}

  onModuleInit(): void {
    this.jobs.register({
      name: TRASH_PURGE_JOB,
      cron: '0 3 * * *',
      run: () => this.trash.purge(new Date()),
    });
  }
}
