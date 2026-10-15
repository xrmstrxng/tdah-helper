import {
  boolean,
  doublePrecision,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from './users.js';

/**
 * Suggested fields per collection model (people and tags rules 8 to 13). Rows with a null
 * user_id are the app defaults, seeded by a migration; a user's own rows (custom or
 * deactivated suggestions) take precedence over a default with the same key.
 */
export const fieldSuggestions = pgTable(
  'field_suggestions',
  {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    model: text('model').notNull(),
    key: text('key').notNull(),
    /** Translation key; null for a suggestion the user typed, which uses `label`. */
    labelKey: text('label_key'),
    label: text('label'),
    type: text('type').notNull(),
    group: text('group'),
    sortOrder: doublePrecision('sort_order').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createsEvent: boolean('creates_event').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [index('field_suggestions_user_id_idx').on(table.userId)],
);
