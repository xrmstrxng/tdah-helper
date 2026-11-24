import { File } from 'expo-file-system';

/** Deletes the recording once it is no longer needed (voice capture rule 5). */
export function removeRecording(uri: string): void {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The system cleans its temporary folder anyway.
  }
}
