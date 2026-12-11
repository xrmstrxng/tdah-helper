import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  AppError,
  RECORDING_MAX_BYTES,
  transcriptionRequestSchema,
  type TranscriptionRequest,
  type TranscriptionResponse,
} from '@recto/contracts';
import { ZodValidationPipe } from '../../shared/validation/zod-validation.pipe.js';
import { WhisperClient } from './whisper-client.js';

/** The part of a multer file this route reads. */
interface UploadedAudio {
  buffer: Buffer;
  mimetype: string;
}

@Controller('transcriptions')
export class TranscriptionController {
  constructor(private readonly whisper: WhisperClient) {}

  /**
   * Voice capture (voice capture rules 2 to 4): the recording is transcribed and dropped;
   * only the text comes back, for the device to read like typed text. Signed in only, like
   * every route.
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  // Over the limit, multer answers 413 (PAYLOAD_TOO_LARGE) before the audio is kept.
  @UseInterceptors(
    FileInterceptor('audio', { limits: { fileSize: RECORDING_MAX_BYTES, files: 1 } }),
  )
  async transcribe(
    @UploadedFile() audio: UploadedAudio | undefined,
    @Body(new ZodValidationPipe(transcriptionRequestSchema)) body: TranscriptionRequest,
  ): Promise<TranscriptionResponse> {
    if (!audio) throw new AppError('VALIDATION_FAILED');
    if (!audio.mimetype.startsWith('audio/')) throw new AppError('UNSUPPORTED_MEDIA_TYPE');
    const text = await this.whisper.transcribe(
      { buffer: audio.buffer, mimeType: audio.mimetype },
      body.language,
    );
    return { text: text.trim() };
  }
}
