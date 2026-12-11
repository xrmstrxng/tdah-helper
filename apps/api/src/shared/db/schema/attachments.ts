import { index, integer, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { notes } from './notes.js';
import { syncedColumns } from './synced-columns.js';

/** An image on a note (docs/domain/attachments.md); the file itself is in object storage. */
export const attachments = pgTable(
  'attachments',
  {
    ...syncedColumns(),
    noteId: uuid('note_id')
      .notNull()
      .references(() => notes.id, { onDelete: 'cascade' }),
    /** Null until the device has uploaded the file. */
    storageKey: text('storage_key'),
    // Checked against attachmentRowSchema by the attachments service, like other enums kept as text.
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width'),
    height: integer('height'),
    status: text('status').notNull().default('pending'),
  },
  (table) => [
    index('attachments_user_id_idx').on(table.userId),
    index('attachments_note_id_idx').on(table.noteId),
  ],
);
