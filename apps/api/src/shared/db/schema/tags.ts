import { index, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { collections } from './collections.js';
import { syncedColumns } from './synced-columns.js';

/** User-created labels for people and collections (people and tags rules 14 to 18). */
export const tags = pgTable(
  'tags',
  {
    ...syncedColumns(),
    // Unique per user among live tags, ignoring case and accents: checked by the tags service.
    name: text('name').notNull(),
    color: text('color'),
    emoji: text('emoji'),
  },
  (table) => [index('tags_user_id_idx').on(table.userId)],
);

export const collectionTags = pgTable(
  'collection_tags',
  {
    ...syncedColumns(),
    collectionId: uuid('collection_id')
      .notNull()
      .references(() => collections.id, { onDelete: 'cascade' }),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => [
    index('collection_tags_user_id_idx').on(table.userId),
    uniqueIndex('collection_tags_collection_tag_unique').on(table.collectionId, table.tagId),
  ],
);
