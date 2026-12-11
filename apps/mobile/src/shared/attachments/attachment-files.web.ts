// The browser has no app folder: picked images stay in memory for this session. An image added
// on the web and not uploaded before the tab closes stays "waiting" until it is removed.
const files = new Map<string, { blob: Blob; url: string }>();

export async function keepFile(attachmentId: string, sourceUri: string): Promise<number> {
  const blob = await (await fetch(sourceUri)).blob();
  files.set(attachmentId, { blob, url: URL.createObjectURL(blob) });
  return blob.size;
}

export function keepBytes(attachmentId: string, bytes: Uint8Array): number {
  const blob = new Blob([bytes as BlobPart], { type: 'image/jpeg' });
  files.set(attachmentId, { blob, url: URL.createObjectURL(blob) });
  return blob.size;
}

export function findLocalFile(attachmentId: string): string | null {
  return files.get(attachmentId)?.url ?? null;
}

export async function uploadFile(
  attachmentId: string,
  url: string,
  headers: Record<string, string>,
): Promise<number> {
  const kept = files.get(attachmentId);
  if (!kept) return 404;
  const response = await fetch(url, { method: 'PUT', headers, body: kept.blob });
  return response.status;
}

export async function downloadFile(attachmentId: string, url: string): Promise<void> {
  const blob = await (await fetch(url)).blob();
  files.set(attachmentId, { blob, url: URL.createObjectURL(blob) });
}

export async function readLocalFile(attachmentId: string): Promise<Uint8Array | null> {
  const kept = files.get(attachmentId);
  return kept ? new Uint8Array(await kept.blob.arrayBuffer()) : null;
}

export function removeLocalFile(attachmentId: string): void {
  const kept = files.get(attachmentId);
  if (kept) URL.revokeObjectURL(kept.url);
  files.delete(attachmentId);
}
