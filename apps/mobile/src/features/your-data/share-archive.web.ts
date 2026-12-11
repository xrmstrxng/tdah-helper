/** The browser downloads the zip. */
export function shareArchive(zip: Uint8Array, fileName: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  return Promise.resolve();
}
