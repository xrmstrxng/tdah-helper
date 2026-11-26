import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { collections } from './collections.js';
import { syncedColumns } from './synced-columns.js';

export const notes = pgTable(
  'notes',
  {
    ...syncedColumns(),
    kind: text('kind').notNull().default('note'),
    title: text('title'),
    content: text('content').notNull().default(''),
    fields: jsonb('fields').$type<Record<string, unknown>>().notNull().default({}),
    priority: text('priority').notNull().default('normal'),
    sortOrder: doublePrecision('sort_order').notNull().default(0),
    locked: boolean('locked').notNull().default(false),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    lastTouchedAt: timestamp('last_touched_at', { withTimezone: true }).defaultNow().notNull(),
    /** 1 to 5 stars, or none (notes and collections rule 45). */
    rating: integer('rating'),
    /** The heart (notes and collections rule 47). */
    favorite: boolean('favorite').notNull().default(false),
  },
  (table) => [index('notes_user_id_idx').on(table.userId)],
);

/** A note in a collection. A note with no live membership belongs to the Inbox. */
export const noteCollections = pgTable(
  'note_collections',
  {
    ...syncedColumns(),
    noteId: uuid('note_id')
      .notNull()
      .references(() => notes.id, { onDelete: 'cascade' }),
    collectionId: uuid('collection_id')
      .notNull()
      .references(() => collections.id, { onDelete: 'cascade' }),
  },
  (table) => [
    index('note_collections_user_id_idx').on(table.userId),
    uniqueIndex('note_collections_note_collection_unique').on(table.noteId, table.collectionId),
  ],
);

/** A link from one note to another; the target shows it as a backlink (rules 17 and 18). */
export const noteLinks = pgTable(
  'note_links',
  {
    ...syncedColumns(),
    fromNoteId: uuid('from_note_id')
      .notNull()
      .references(() => notes.id, { onDelete: 'cascade' }),
    toNoteId: uuid('to_note_id')
      .notNull()
      .references(() => notes.id, { onDelete: 'cascade' }),
  },
  (table) => [
    index('note_links_user_id_idx').on(table.userId),
    uniqueIndex('note_links_from_to_unique').on(table.fromNoteId, table.toNoteId),
  ],
);
