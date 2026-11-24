import { Module } from '@nestjs/common';
import { AttachmentsModule } from '../attachments/attachments.module.js';
import { AttachmentsService } from '../attachments/attachments.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { CollectionsService } from '../collections/collections.service.js';
import { MoodModule } from '../mood/mood.module.js';
import { MoodService } from '../mood/mood.service.js';
import { NotesModule } from '../notes/notes.module.js';
import { PreferencesModule } from '../preferences/preferences.module.js';
import { PreferencesService } from '../preferences/preferences.service.js';
import { NotesService } from '../notes/notes.service.js';
import { SchedulingModule } from '../scheduling/scheduling.module.js';
import { SchedulingService } from '../scheduling/scheduling.service.js';
import { TagsModule } from '../tags/tags.module.js';
import { TagsService } from '../tags/tags.service.js';
import { SYNC_TABLE_HANDLERS, type SyncTableHandlers } from './sync-table-handlers.js';
import { SyncController } from './sync.controller.js';
import { SyncService } from './sync.service.js';

interface TableServices {
  notes: NotesService;
  collections: CollectionsService;
  tags: TagsService;
  scheduling: SchedulingService;
  mood: MoodService;
  preferences: PreferencesService;
  attachments: AttachmentsService;
}

/** Which module's service applies uploads to each synced table. */
function buildTableHandlers({
  notes,
  collections,
  tags,
  scheduling,
  mood,
  preferences,
  attachments,
}: TableServices): SyncTableHandlers {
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
    mood_entries: (...args) => mood.applyEntryChange(...args),
    user_preferences: (...args) => preferences.applyPreferencesChange(...args),
    notification_settings: (...args) => preferences.applyNotificationSettingsChange(...args),
    attachments: (...args) => attachments.applyAttachmentChange(...args),
  };
}

@Module({
  imports: [
    AuthModule,
    NotesModule,
    CollectionsModule,
    TagsModule,
    SchedulingModule,
    MoodModule,
    PreferencesModule,
    AttachmentsModule,
  ],
  controllers: [SyncController],
  providers: [
    {
      provide: SYNC_TABLE_HANDLERS,
      // Nest injects positionally, in the order of `inject`.
      useFactory: (
        ...[notes, collections, tags, scheduling, mood, preferences, attachments]: [
          NotesService,
          CollectionsService,
          TagsService,
          SchedulingService,
          MoodService,
          PreferencesService,
          AttachmentsService,
        ]
      ) =>
        buildTableHandlers({
          notes,
          collections,
          tags,
          scheduling,
          mood,
          preferences,
          attachments,
        }),
      inject: [
        NotesService,
        CollectionsService,
        TagsService,
        SchedulingService,
        MoodService,
        PreferencesService,
        AttachmentsService,
      ],
    },
    SyncService,
  ],
})
export class SyncModule {}
