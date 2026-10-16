import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { CollectionsService } from '../collections/collections.service.js';
import { NotesModule } from '../notes/notes.module.js';
import { NotesService } from '../notes/notes.service.js';
import { SchedulingModule } from '../scheduling/scheduling.module.js';
import { SchedulingService } from '../scheduling/scheduling.service.js';
import { TagsModule } from '../tags/tags.module.js';
import { TagsService } from '../tags/tags.service.js';
import { SYNC_TABLE_HANDLERS, type SyncTableHandlers } from './sync-table-handlers.js';
import { SyncController } from './sync.controller.js';
import { SyncService } from './sync.service.js';

/** Which module's service applies uploads to each synced table. */
function buildTableHandlers(
  notes: NotesService,
  collections: CollectionsService,
  tags: TagsService,
  scheduling: SchedulingService,
): SyncTableHandlers {
  return {
    notes: (...args) => notes.applyNoteChange(...args),
    note_collections: (...args) => notes.applyMembershipChange(...args),
    note_links: (...args) => notes.applyLinkChange(...args),
    collections: (...args) => collections.applyCollectionChange(...args),
    field_suggestions: (...args) => collections.applyFieldSuggestionChange(...args),
    tags: (...args) => tags.applyTagChange(...args),
    collection_tags: (...args) => tags.applyCollectionTagChange(...args),
    events: (...args) => scheduling.applyEventChange(...args),
    event_occurrences: (...args) => scheduling.applyOccurrenceChange(...args),
    reminders: (...args) => scheduling.applyReminderChange(...args),
  };
}

@Module({
  imports: [AuthModule, NotesModule, CollectionsModule, TagsModule, SchedulingModule],
  controllers: [SyncController],
  providers: [
    {
      provide: SYNC_TABLE_HANDLERS,
      useFactory: buildTableHandlers,
      inject: [NotesService, CollectionsService, TagsService, SchedulingService],
    },
    SyncService,
  ],
})
export class SyncModule {}
