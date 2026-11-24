import type { TranscriptionResponse } from '@recto/contracts';
import { requestAuthorized } from '../../shared/api/request-authorized';
import type { AuthSession } from '../../shared/auth/auth-session';
import { buildRecordingForm } from './recording-form';

/** Sends a recording to be transcribed and returns the text (voice capture rule 2). */
export async function transcribeRecording(
  session: AuthSession,
  uri: string,
  language: 'pt' | 'en',
): Promise<string> {
  const { text } = await requestAuthorized<TranscriptionResponse>(session, '/v1/transcriptions', {
    method: 'POST',
    body: await buildRecordingForm(uri, language),
  });
  return text;
}
