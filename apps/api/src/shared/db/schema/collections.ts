import { sql } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  index,
  jsonb,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { syncedColumns } from './synced-columns.js';

export const collections = pgTable(
  'collections',
  {
    ...syncedColumns(),
    // Tree rules (max depth 3, no cycles) are enforced by core in Phase 3, not by a foreign key.
    parentId: uuid('parent_id'),
    /** `inbox`, `ideas`... for system collections, null otherwise. */
    systemKey: text('system_key'),
    model: text('model').notNull().default('notes'),
    /** Null for a system collection the user never renamed: the app shows its translation. */
    name: text('name'),
    emoji: text('emoji'),
    color: text('color'),
    fields: jsonb('fields').$type<Record<string, unknown>>().notNull().default({}),
    defaultPriority: text('default_priority'),
    sortOrder: doublePrecision('sort_order').notNull().default(0),
    pinned: boolean('pinned').notNull().default(false),
    comfort: boolean('comfort').notNull().default(false),
    resurfacing: boolean('resurfacing').notNull().default(false),
    offlineAttachments: boolean('offline_attachments').notNull().default(false),
    locked: boolean('locked').notNull().default(false),
  },
  (table) => [
    index('collections_user_id_idx').on(table.userId),
    uniqueIndex('collections_user_system_key_unique')
      .on(table.userId, table.systemKey)
      .where(sql`${table.systemKey} is not null`),
  ],
);
