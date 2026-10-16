import { Module } from '@nestjs/common';
import { CollectionsModule } from '../collections/collections.module.js';
import { NotesModule } from '../notes/notes.module.js';
import { SchedulingRepository } from './scheduling.repository.js';
import { SchedulingService } from './scheduling.service.js';

@Module({
  imports: [NotesModule, CollectionsModule],
  providers: [SchedulingRepository, SchedulingService],
  exports: [SchedulingService],
})
export class SchedulingModule {}
