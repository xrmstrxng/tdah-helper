import { Injectable } from '@nestjs/common';
import { calculateTrashPurgeCutoff } from '@echodump/core';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { CollectionsService } from '../collections/collections.service.js';
import { NotesService } from '../notes/notes.service.js';
import { TagsService } from '../tags/tags.service.js';

@Injectable()
export class TrashService {
  constructor(
    private readonly notes: NotesService,
    private readonly collections: CollectionsService,
    private readonly tags: TagsService,
    @InjectPinoLogger(TrashService.name) private readonly logger: PinoLogger,
  ) {}

  /** Permanently removes what stayed in Trash longer than 30 days (notes rule 25). */
  async purge(now: Date): Promise<void> {
    const cutoff = calculateTrashPurgeCutoff(now);
    const removed =
      (await this.notes.purgeTrashedBefore(cutoff)) +
      (await this.collections.purgeTrashedBefore(cutoff)) +
      (await this.tags.purgeTrashedBefore(cutoff));
    this.logger.info({ removed, cutoff: cutoff.toISOString() }, 'trash purged');
  }
}
