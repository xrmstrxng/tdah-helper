import { Module } from '@nestjs/common';
import { MoodRepository } from './mood.repository.js';
import { MoodService } from './mood.service.js';

@Module({
  providers: [MoodRepository, MoodService],
  exports: [MoodService],
})
export class MoodModule {}
