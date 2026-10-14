import { Module } from '@nestjs/common';
import { CollectionsModule } from '../collections/collections.module.js';
import { NotesModule } from '../notes/notes.module.js';
import { TrashService } from './trash.service.js';

/** Trash spans notes and collections; this module only schedules and runs the purge. */
@Module({
  imports: [NotesModule, CollectionsModule],
  providers: [TrashService],
})
export class TrashModule {}
