import { Module } from '@nestjs/common';
import { CollectionsModule } from '../collections/collections.module.js';
import { NotesRepository } from './notes.repository.js';
import { NotesService } from './notes.service.js';

@Module({
  imports: [CollectionsModule],
  providers: [NotesRepository, NotesService],
  exports: [NotesService],
})
export class NotesModule {}
