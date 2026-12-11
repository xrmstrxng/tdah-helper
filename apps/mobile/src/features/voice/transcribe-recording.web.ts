import type { TranscriptionResponse } from '@recto/contracts';
import { requestAuthorized } from '../../shared/api/request-authorized';
import type { AuthSession } from '../../shared/auth/auth-session';

/** The browser records to a blob URL; the form carries the blob itself (voice capture rule 2). */
export async function transcribeRecording(
  session: AuthSession,
  uri: string,
  language: 'pt' | 'en',
): Promise<string> {
  const blob = await (await fetch(uri)).blob();
  const form = new FormData();
  form.append('audio', blob, 'recording.webm');
  form.append('language', language);
  const { text } = await requestAuthorized<TranscriptionResponse>(session, '/v1/transcriptions', {
    method: 'POST',
    body: form,
  });
  return text;
}
