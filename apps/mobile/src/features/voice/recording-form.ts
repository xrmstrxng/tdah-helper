/** The form for POST /v1/transcriptions: React Native sends a file by its URI. */
export function buildRecordingForm(uri: string, language: string): Promise<FormData> {
  const form = new FormData();
  // React Native's FormData takes { uri, name, type } for a file on the device.
  form.append('audio', { uri, name: 'recording.m4a', type: 'audio/m4a' } as unknown as Blob);
  form.append('language', language);
  return Promise.resolve(form);
}

/** Deletes the recording once it is no longer needed (voice capture rule 5). */
export { removeRecording } from './remove-recording';
