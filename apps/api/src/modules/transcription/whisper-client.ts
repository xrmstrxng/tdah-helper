import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@recto/contracts';
import { ENV, type Env } from '../../shared/config/env.js';

/** Whisper is slow on a CPU; a two minute recording can take a while. */
const TRANSCRIPTION_TIMEOUT_MS = 120_000;

export interface Recording {
  buffer: Buffer;
  mimeType: string;
}

/**
 * The self-hosted Whisper ASR webservice (ADR 0033). The audio goes only there; nothing
 * leaves the user's own server.
 */
@Injectable()
export class WhisperClient {
  private readonly baseUrl: string | undefined;

  constructor(@Inject(ENV) env: Env) {
    this.baseUrl = env.TRANSCRIPTION_URL;
  }

  async transcribe(recording: Recording, language: string): Promise<string> {
    if (!this.baseUrl) throw new AppError('TRANSCRIPTION_UNAVAILABLE');
    const form = new FormData();
    form.append(
      'audio_file',
      new Blob([new Uint8Array(recording.buffer)], { type: recording.mimeType }),
      'recording',
    );
    const url = new URL('/asr', this.baseUrl);
    url.search = new URLSearchParams({
      task: 'transcribe',
      language,
      output: 'json',
      encode: 'true',
    }).toString();
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(TRANSCRIPTION_TIMEOUT_MS),
      });
    } catch {
      throw new AppError('TRANSCRIPTION_UNAVAILABLE');
    }
    if (!response.ok) throw new AppError('TRANSCRIPTION_UNAVAILABLE');
    const body = (await response.json()) as { text?: unknown };
    return typeof body.text === 'string' ? body.text : '';
  }
}
