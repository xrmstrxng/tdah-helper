import { Injectable, type OnModuleInit } from '@nestjs/common';
import { calculateTrashPurgeCutoff } from '@echodump/core';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Jobs } from '../../shared/jobs/jobs.js';
import { CollectionsService } from '../collections/collections.service.js';
import { NotesService } from '../notes/notes.service.js';

export const TRASH_PURGE_JOB = 'trash-purge';

@Injectable()
export class TrashService implements OnModuleInit {
  constructor(
    private readonly notes: NotesService,
    private readonly collections: CollectionsService,
    private readonly jobs: Jobs,
    @InjectPinoLogger(TrashService.name) private readonly logger: PinoLogger,
  ) {}

  onModuleInit(): void {
    // Daily at 03:00 UTC, a quiet hour for most users in the Americas and Europe.
    this.jobs.register({
      name: TRASH_PURGE_JOB,
      cron: '0 3 * * *',
      run: () => this.purge(new Date()),
    });
  }

  /** Permanently removes what stayed in Trash longer than 30 days (notes rule 25). */
  async purge(now: Date): Promise<void> {
    const cutoff = calculateTrashPurgeCutoff(now);
    const removed =
      (await this.notes.purgeTrashedBefore(cutoff)) +
      (await this.collections.purgeTrashedBefore(cutoff));
    this.logger.info({ removed, cutoff: cutoff.toISOString() }, 'trash purged');
  }
}
