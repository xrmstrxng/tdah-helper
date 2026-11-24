import { File } from 'expo-file-system';

/** The picked zip's bytes. */
export function readArchive(uri: string): Promise<Uint8Array> {
  return new File(uri).bytes();
}
