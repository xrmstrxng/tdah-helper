import { noteKindSchema, prioritySchema } from '@recto/contracts';
import type { ExportCollection, ExportNote } from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import type { TFunction } from 'i18next';
import { getCollectionName } from '../../shared/collections/collection-name';

interface CollectionRecord {
  id: string;
  parent_id: string | null;
  name: string | null;
  system_key: string | null;
  model: string | null;
  emoji: string | null;
  color: string | null;
  fields: string | null;
  default_priority: string | null;
  pinned: number | null;
  comfort: number | null;
  resurfacing: number | null;
  offline_attachments: number | null;
  locked: number | null;
}

interface NoteRecord {
  id: string;
  kind: string | null;
  title: string | null;
  content: string | null;
  priority: string | null;
  fields: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

export interface ExportAttachment {
  id: string;
  noteId: string;
  hasFile: boolean;
}

function parseObject(text: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(text ?? '{}');
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function group(rows: readonly { key: string; value: string }[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const { key, value } of rows) groups.set(key, [...(groups.get(key) ?? []), value]);
  return groups;
}

/**
 * Everything the export writes, read from the local database (export and import rule 1):
 * live collections and notes (archived ones too, never Trash), their memberships, links and
 * attachments.
 */
export async function loadExportData(db: CommonPowerSyncDatabase, t: TFunction) {
  const collectionRows = await db.getAll<CollectionRecord>(
    `SELECT id, parent_id, name, system_key, model, emoji, color, fields, default_priority,
       pinned, comfort, resurfacing, offline_attachments, locked
     FROM collections WHERE deleted_at IS NULL ORDER BY sort_order, name`,
  );
  const noteRows = await db.getAll<NoteRecord>(
    `SELECT id, kind, title, content, priority, fields, created_at, updated_at, archived_at
     FROM notes WHERE deleted_at IS NULL ORDER BY created_at, id`,
  );
  const memberships = group(
    await db.getAll<{ key: string; value: string }>(
      `SELECT nc.note_id AS key, nc.collection_id AS value FROM note_collections nc
       JOIN collections c ON c.id = nc.collection_id
       WHERE nc.deleted_at IS NULL AND c.deleted_at IS NULL`,
    ),
  );
  const links = group(
    await db.getAll<{ key: string; value: string }>(
      'SELECT from_note_id AS key, to_note_id AS value FROM note_links WHERE deleted_at IS NULL',
    ),
  );
  const attachments = await db.getAll<{ id: string; note_id: string; storage_key: string | null }>(
    'SELECT id, note_id, storage_key FROM attachments WHERE deleted_at IS NULL ORDER BY created_at, id',
  );

  const collections: ExportCollection[] = collectionRows.map((row) => ({
    id: row.id,
    parentId: row.parent_id,
    name: getCollectionName(row, t),
    systemKey: row.system_key,
    model: row.model ?? 'notes',
    emoji: row.emoji,
    color: row.color,
    fields: parseObject(row.fields),
    defaultPriority: prioritySchema.nullable().catch(null).parse(row.default_priority),
    pinned: row.pinned === 1,
    comfort: row.comfort === 1,
    resurfacing: row.resurfacing === 1,
    offlineAttachments: row.offline_attachments === 1,
    locked: row.locked === 1,
  }));
  const notes: Omit<ExportNote, 'attachmentIds'>[] = noteRows.map((row) => ({
    id: row.id,
    kind: noteKindSchema.catch('note').parse(row.kind),
    title: row.title,
    content: row.content ?? '',
    priority: prioritySchema.catch('normal').parse(row.priority),
    fields: parseObject(row.fields),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    archivedAt: row.archived_at,
    collectionIds: memberships.get(row.id) ?? [],
    linkedNoteIds: links.get(row.id) ?? [],
  }));
  return {
    collections,
    notes,
    attachments: attachments.map((row) => ({
      id: row.id,
      noteId: row.note_id,
      hasFile: row.storage_key !== null,
    })),
  };
}
