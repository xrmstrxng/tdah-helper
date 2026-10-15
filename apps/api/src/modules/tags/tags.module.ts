import { Module } from '@nestjs/common';
import { CollectionsModule } from '../collections/collections.module.js';
import { TagsRepository } from './tags.repository.js';
import { TagsService } from './tags.service.js';

@Module({
  imports: [CollectionsModule],
  providers: [TagsRepository, TagsService],
  exports: [TagsService],
})
export class TagsModule {}
