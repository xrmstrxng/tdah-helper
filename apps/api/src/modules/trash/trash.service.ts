import { Inject, Injectable } from '@nestjs/common';
import { calculateTrashPurgeCutoff } from '@echodump/core';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { TRASH_PURGERS, type TrashPurger } from './trash-purgers.js';

@Injectable()
export class TrashService {
  constructor(
    @Inject(TRASH_PURGERS) private readonly purgers: readonly TrashPurger[],
    @InjectPinoLogger(TrashService.name) private readonly logger: PinoLogger,
  ) {}

  /** Permanently removes what stayed in Trash longer than 30 days (notes rule 25). */
  async purge(now: Date): Promise<void> {
    const cutoff = calculateTrashPurgeCutoff(now);
    let removed = 0;
    for (const purger of this.purgers) removed += await purger.purgeTrashedBefore(cutoff);
    this.logger.info({ removed, cutoff: cutoff.toISOString() }, 'trash purged');
  }
}
