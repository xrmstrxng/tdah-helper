// Shared by the Markdown export and import (docs/domain/export-and-import.md).

/** Name of the manifest at the root of an export. */
export const EXPORT_MANIFEST_PATH = 'recto.json';

/** Folder of attachment files inside an export. */
export const EXPORT_ATTACHMENTS_DIR = 'attachments';

/** Folder of notes that are in no collection (the Inbox). */
export const EXPORT_INBOX_DIR = 'Inbox';

export const EXPORT_FORMAT = 'recto-export';
export const EXPORT_VERSION = 1;

/** Longest file or folder name an export writes, before ".md". */
const MAX_NAME_LENGTH = 80;

/**
 * A name that works as a file or folder name everywhere and inside an Obsidian link:
 * no slashes, reserved characters, link syntax or trailing dots and spaces.
 */
export function toSafeName(name: string, fallback: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|#^[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH)
    .replace(/[. ]+$/, '');
  return cleaned === '' ? fallback : cleaned;
}

/** A note's attachment file inside the export. */
export function attachmentExportPath(attachmentId: string): string {
  return `${EXPORT_ATTACHMENTS_DIR}/${attachmentId}.jpg`;
}
