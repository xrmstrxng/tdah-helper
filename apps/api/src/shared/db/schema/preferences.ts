import { boolean, index, integer, jsonb, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { syncedColumns } from './synced-columns.js';

// Enums are kept as text and checked by the contracts schemas, like other synced tables.

/** One row per user (docs/domain/preferences.md); no row means every default. */
export const userPreferences = pgTable(
  'user_preferences',
  {
    ...syncedColumns(),
    appearance: text('appearance').notNull().default('auto'),
    textSize: text('text_size').notNull().default('default'),
    density: text('density').notNull().default('comfortable'),
    reduceMotion: boolean('reduce_motion').notNull().default(false),
    highContrast: boolean('high_contrast').notNull().default(false),
    readableFont: boolean('readable_font').notNull().default(false),
    homeSummary: boolean('home_summary').notNull().default(false),
    hardDayMode: boolean('hard_day_mode').notNull().default(false),
    resurfacingDailyLimit: integer('resurfacing_daily_limit').notNull().default(1),
    autoEscalate: boolean('auto_escalate').notNull().default(true),
    autoArchiveDays: integer('auto_archive_days').notNull().default(30),
    quietStart: text('quiet_start'),
    quietEnd: text('quiet_end'),
    quietAllowsImportant: boolean('quiet_allows_important').notNull().default(true),
    locale: text('locale'),
  },
  (table) => [uniqueIndex('user_preferences_user_unique').on(table.userId)],
);

/** One row per user and notification type (reminders rules 2, 5, 8 and 11). */
export const notificationSettings = pgTable(
  'notification_settings',
  {
    ...syncedColumns(),
    type: text('type').notNull(),
    enabled: boolean('enabled').notNull().default(true),
    defaultOffsets: jsonb('default_offsets').$type<number[]>().notNull(),
    insistence: text('insistence').notNull().default('once'),
    repeatEveryMinutes: integer('repeat_every_minutes').notNull().default(30),
    tone: text('tone').notNull().default('discreet'),
    timeOfDay: text('time_of_day').notNull().default('09:00'),
  },
  (table) => [
    index('notification_settings_user_id_idx').on(table.userId),
    uniqueIndex('notification_settings_user_type_unique').on(table.userId, table.type),
  ],
);
