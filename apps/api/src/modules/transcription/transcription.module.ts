import { Module } from '@nestjs/common';
import { TranscriptionController } from './transcription.controller.js';
import { WhisperClient } from './whisper-client.js';

@Module({
  controllers: [TranscriptionController],
  providers: [WhisperClient],
})
export class TranscriptionModule {}
