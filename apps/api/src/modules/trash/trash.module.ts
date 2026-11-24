import { Module } from '@nestjs/common';
import { AttachmentsModule } from '../attachments/attachments.module.js';
import { AttachmentsService } from '../attachments/attachments.service.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { CollectionsService } from '../collections/collections.service.js';
import { MoodModule } from '../mood/mood.module.js';
import { MoodService } from '../mood/mood.service.js';
import { NotesModule } from '../notes/notes.module.js';
import { NotesService } from '../notes/notes.service.js';
import { SchedulingModule } from '../scheduling/scheduling.module.js';
import { SchedulingService } from '../scheduling/scheduling.service.js';
import { TagsModule } from '../tags/tags.module.js';
import { TagsService } from '../tags/tags.service.js';
import { TrashPurgeJob } from './trash-purge.job.js';
import { TRASH_PURGERS, type TrashPurger } from './trash-purgers.js';
import { TrashService } from './trash.service.js';

/**
 * Trash spans several modules; this module only schedules and runs the purge. Rows that hang
 * off other rows go first (attachments, whose files are removed too, and events before notes), though foreign keys cascade anyway.
 */
@Module({
  imports: [
    AttachmentsModule,
    NotesModule,
    CollectionsModule,
    TagsModule,
    SchedulingModule,
    MoodModule,
  ],
  providers: [
    {
      provide: TRASH_PURGERS,
      useFactory: (...purgers: TrashPurger[]) => purgers,
      inject: [
        AttachmentsService,
        SchedulingService,
        NotesService,
        CollectionsService,
        TagsService,
        MoodService,
      ],
    },
    TrashService,
    TrashPurgeJob,
  ],
})
export class TrashModule {}
