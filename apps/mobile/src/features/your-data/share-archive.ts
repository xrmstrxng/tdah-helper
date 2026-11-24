import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

/** Hands the zip to the system share sheet (Files, Drive, AirDrop, email...). */
export async function shareArchive(zip: Uint8Array, fileName: string): Promise<void> {
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(zip);
  await shareAsync(file.uri, {
    mimeType: 'application/zip',
    UTI: 'public.zip-archive',
    dialogTitle: fileName,
  });
}
