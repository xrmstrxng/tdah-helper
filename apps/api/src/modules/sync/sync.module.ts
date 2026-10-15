import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { NotesModule } from '../notes/notes.module.js';
import { TagsModule } from '../tags/tags.module.js';
import { SyncController } from './sync.controller.js';
import { SyncService } from './sync.service.js';

@Module({
  imports: [AuthModule, NotesModule, CollectionsModule, TagsModule],
  controllers: [SyncController],
  providers: [SyncService],
})
export class SyncModule {}
