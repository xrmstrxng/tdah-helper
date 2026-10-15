import { Module } from '@nestjs/common';
import { CollectionsModule } from '../collections/collections.module.js';
import { NotesModule } from '../notes/notes.module.js';
import { TagsModule } from '../tags/tags.module.js';
import { TrashPurgeJob } from './trash-purge.job.js';
import { TrashService } from './trash.service.js';

/** Trash spans notes and collections; this module only schedules and runs the purge. */
@Module({
  imports: [NotesModule, CollectionsModule, TagsModule],
  providers: [TrashService, TrashPurgeJob],
})
export class TrashModule {}
