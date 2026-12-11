import { Directory, File, Paths } from 'expo-file-system';

// Each attachment's compressed file is kept on the device until (and after) it uploads, so the
// note shows it offline and the upload queue survives a restart.
const folder = () => new Directory(Paths.document, 'attachments');
const fileFor = (attachmentId: string) => new File(folder(), `${attachmentId}.jpg`);

/** Copies a compressed image into the app's attachments folder. Returns its size in bytes. */
export async function keepFile(attachmentId: string, sourceUri: string): Promise<number> {
  const target = folder();
  if (!target.exists) target.create({ intermediates: true });
  const file = fileFor(attachmentId);
  await new File(sourceUri).copy(file);
  return file.size;
}

/** Keeps image bytes as an attachment's file (an import). Returns its size in bytes. */
export function keepBytes(attachmentId: string, bytes: Uint8Array): number {
  const target = folder();
  if (!target.exists) target.create({ intermediates: true });
  const file = fileFor(attachmentId);
  if (file.exists) file.delete();
  file.create();
  file.write(bytes);
  return file.size;
}

/** The kept file's URI, or null when this device never had it. */
export function findLocalFile(attachmentId: string): string | null {
  const file = fileFor(attachmentId);
  return file.exists ? file.uri : null;
}

/** PUTs the kept file to a presigned URL. Returns the HTTP status. */
export async function uploadFile(
  attachmentId: string,
  url: string,
  headers: Record<string, string>,
): Promise<number> {
  const result = await fileFor(attachmentId).upload(url, { httpMethod: 'PUT', headers });
  return result.status;
}

/** Saves an uploaded file from a download URL, so the image shows offline (rule 9). */
export async function downloadFile(attachmentId: string, url: string): Promise<void> {
  const target = folder();
  if (!target.exists) target.create({ intermediates: true });
  await File.downloadFileAsync(url, fileFor(attachmentId), { idempotent: true });
}

/** The kept file's bytes, or null when this device does not have it. */
export async function readLocalFile(attachmentId: string): Promise<Uint8Array | null> {
  const file = fileFor(attachmentId);
  return file.exists ? file.bytes() : null;
}

export function removeLocalFile(attachmentId: string): void {
  const file = fileFor(attachmentId);
  if (file.exists) file.delete();
}
