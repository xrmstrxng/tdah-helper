/** The browser's recording is a blob URL; revoking it frees the memory (voice capture rule 5). */
export function removeRecording(uri: string): void {
  URL.revokeObjectURL(uri);
}
