import { timestamp, uuid } from 'drizzle-orm/pg-core';
import { users } from './users.js';

// Every synced table (docs/architecture/data-model.md convention 2). IDs are UUID v7 created
// on the device; timestamps come from the device too, so offline edits keep their real time.
export function syncedColumns() {
  return {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    /** Soft delete: the row is in Trash and is the sync tombstone. Purged after 30 days. */
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  };
}
