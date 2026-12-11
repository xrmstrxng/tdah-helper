import { attachmentExportPath, buildMarkdownExport } from '@recto/core';
import { strToU8, zipSync, type Zippable } from 'fflate';
import { readLocalFile } from '../../shared/attachments/attachment-files';
import { fetchDownloadUrl } from '../../shared/attachments/fetch-download-url';
import type { AuthSession } from '../../shared/auth/auth-session';
import type { ExportAttachment, loadExportData } from './load-export-data';

export interface ExportSummary {
  notes: number;
  images: number;
  /** Images that could not be read: not on this device and no connection. */
  missingImages: number;
}

async function readAttachment(
  session: AuthSession,
  attachment: ExportAttachment,
): Promise<Uint8Array | null> {
  const local = await readLocalFile(attachment.id);
  if (local) return local;
  if (!attachment.hasFile) return null;
  try {
    const response = await fetch(await fetchDownloadUrl(session, attachment.id));
    return response.ok ? new Uint8Array(await response.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

/**
 * The export as one zip (export and import rule 5): the Markdown files, the manifest and
 * every image this device can read, from its own folder or downloaded when online.
 */
export async function buildExportArchive(
  session: AuthSession,
  data: Awaited<ReturnType<typeof loadExportData>>,
  now: Date,
): Promise<{ zip: Uint8Array; summary: ExportSummary }> {
  const images = new Map<string, Uint8Array>();
  for (const attachment of data.attachments) {
    const bytes = await readAttachment(session, attachment);
    if (bytes) images.set(attachment.id, bytes);
  }
  const attachmentsByNote = new Map<string, string[]>();
  for (const attachment of data.attachments) {
    if (!images.has(attachment.id)) continue;
    const ids = attachmentsByNote.get(attachment.noteId) ?? [];
    attachmentsByNote.set(attachment.noteId, [...ids, attachment.id]);
  }
  const files = buildMarkdownExport({
    collections: data.collections,
    notes: data.notes.map((note) => ({
      ...note,
      attachmentIds: attachmentsByNote.get(note.id) ?? [],
    })),
    exportedAt: now.toISOString(),
  });
  const entries: Zippable = {};
  for (const file of files) entries[file.path] = strToU8(file.text);
  // Images are already compressed: storing them as is keeps the zip fast to build.
  for (const [id, bytes] of images) entries[attachmentExportPath(id)] = [bytes, { level: 0 }];
  return {
    zip: zipSync(entries, { level: 6 }),
    summary: {
      notes: data.notes.length,
      images: images.size,
      missingImages: data.attachments.length - images.size,
    },
  };
}
