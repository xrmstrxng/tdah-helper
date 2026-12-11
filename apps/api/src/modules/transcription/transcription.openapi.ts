import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { transcriptionLanguages, transcriptionResponseSchema } from '@recto/contracts';
import { z } from 'zod';
import { jsonContent, problemResponse } from '../../openapi/content.js';

export function registerTranscriptionPaths(registry: OpenAPIRegistry, problem: z.ZodType): void {
  registry.registerPath({
    method: 'post',
    path: '/v1/transcriptions',
    tags: ['transcription'],
    summary: 'Transcribe a voice recording (at most 10 MB); the audio is not kept',
    request: {
      body: {
        content: {
          'multipart/form-data': {
            schema: z
              .object({
                audio: z.string().meta({ format: 'binary', description: 'The recording' }),
                language: z.enum(transcriptionLanguages),
              })
              .meta({ id: 'TranscriptionRequest' }),
          },
        },
      },
    },
    responses: {
      200: {
        description: 'What was said',
        content: jsonContent(transcriptionResponseSchema.meta({ id: 'TranscriptionResponse' })),
      },
      401: problemResponse(problem, 'UNAUTHENTICATED or SESSION_EXPIRED'),
      413: problemResponse(problem, 'PAYLOAD_TOO_LARGE: larger than 10 MB'),
      415: problemResponse(problem, 'UNSUPPORTED_MEDIA_TYPE: not an audio file'),
      422: problemResponse(problem, 'VALIDATION_FAILED: no audio or an unknown language'),
      503: problemResponse(
        problem,
        'TRANSCRIPTION_UNAVAILABLE: the Whisper service is not configured, down or failed',
      ),
    },
  });
}
