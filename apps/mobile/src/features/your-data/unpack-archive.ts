import type { ImportFile } from '@recto/core';
import { strFromU8, unzipSync } from 'fflate';

/** Text files (Markdown and the manifest) and image bytes, by their path in the zip. */
export function unpackArchive(zip: Uint8Array): {
  files: ImportFile[];
  images: Map<string, Uint8Array>;
} {
  const entries = unzipSync(zip);
  const files: ImportFile[] = [];
  const images = new Map<string, Uint8Array>();
  for (const [rawPath, bytes] of Object.entries(entries)) {
    // Zips made by hand often wrap everything in one folder, and macOS adds __MACOSX.
    if (rawPath.startsWith('__MACOSX/') || rawPath.endsWith('/')) continue;
    const path = rawPath.replace(/\\/g, '/');
    if (/\.(md|json)$/i.test(path)) files.push({ path, text: strFromU8(bytes) });
    else if (/\.(jpe?g|png|webp|heic)$/i.test(path)) images.set(path.toLowerCase(), bytes);
  }
  return stripCommonFolder(files, images);
}

/** "My export/Work/Plan.md" becomes "Work/Plan.md" when every file sits in that one folder. */
function stripCommonFolder(files: ImportFile[], images: Map<string, Uint8Array>) {
  const [firstFile] = files;
  if (!firstFile || !firstFile.path.includes('/')) return { files, images };
  const prefix = firstFile.path.slice(0, firstFile.path.indexOf('/') + 1);
  if (!files.every((file) => file.path.startsWith(prefix))) return { files, images };
  const lower = prefix.toLowerCase();
  return {
    files: files.map((file) => ({ ...file, path: file.path.slice(prefix.length) })),
    images: new Map(
      [...images].map(([path, bytes]) => [
        path.startsWith(lower) ? path.slice(lower.length) : path,
        bytes,
      ]),
    ),
  };
}
