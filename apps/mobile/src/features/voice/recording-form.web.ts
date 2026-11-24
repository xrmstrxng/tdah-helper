/** The browser records to a blob URL; the form carries the blob itself. */
export async function buildRecordingForm(uri: string, language: string): Promise<FormData> {
  const blob = await (await fetch(uri)).blob();
  const form = new FormData();
  form.append('audio', blob, 'recording.webm');
  form.append('language', language);
  return form;
}

export function removeRecording(uri: string): void {
  URL.revokeObjectURL(uri);
}
