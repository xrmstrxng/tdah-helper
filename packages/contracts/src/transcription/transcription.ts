import { z } from 'zod';

/** Largest recording the API accepts (voice capture rule 3). */
export const RECORDING_MAX_BYTES = 10 * 1024 * 1024;

/** Longest recording the app makes before it stops on its own (voice capture rule 3). */
export const RECORDING_MAX_SECONDS = 120;

/** Languages a recording can be transcribed in: the app's UI languages. */
export const transcriptionLanguages = ['pt', 'en'] as const;

/** Form fields sent with the `audio` file to POST /v1/transcriptions. */
export const transcriptionRequestSchema = z.object({
  language: z.enum(transcriptionLanguages),
});
export type TranscriptionRequest = z.output<typeof transcriptionRequestSchema>;

export const transcriptionResponseSchema = z.object({
  /** What was said, trimmed; empty when nothing was understood. */
  text: z.string(),
});
export type TranscriptionResponse = z.output<typeof transcriptionResponseSchema>;
