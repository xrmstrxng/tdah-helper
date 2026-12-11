import { z } from 'zod';
import { supportedLocaleSchema } from '../auth/auth.js';
import { sqliteBooleanSchema, syncedColumnsShape } from '../sync/columns.js';

// Preferences (docs/domain/preferences.md). A missing row means every default below, so a new
// account needs no setup; the device writes the row the first time something changes.

export const appearancePreferences = ['auto', 'light', 'dark'] as const;
export const appearancePreferenceSchema = z.enum(appearancePreferences);
export type AppearancePreference = z.infer<typeof appearancePreferenceSchema>;

export const textSizes = ['small', 'default', 'large'] as const;
/** "larger" was the old biggest size, before "small" existed: it reads as "large". */
export const textSizeSchema = z.preprocess(
  (value) => (value === 'larger' ? 'large' : value),
  z.enum(textSizes),
);
export type TextSize = z.infer<typeof textSizeSchema>;

export const densities = ['comfortable', 'compact'] as const;
export const densitySchema = z.enum(densities);
export type Density = z.infer<typeof densitySchema>;

/** Local time of day, "HH:MM" on a 24 hour clock. */
export const localTimeOfDaySchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const AUTO_ARCHIVE_DAYS_MIN = 7;
export const AUTO_ARCHIVE_DAYS_MAX = 365;

/** "Remember this?" a day at most (reminders rule 10); 0 turns it off. */
export const RESURFACING_DAILY_LIMIT_MAX = 3;

/** One row per user (preferences rule 1). */
export const userPreferencesRowSchema = z.object({
  appearance: appearancePreferenceSchema.default('auto'),
  text_size: textSizeSchema.default('default'),
  density: densitySchema.default('comfortable'),
  reduce_motion: sqliteBooleanSchema.default(false),
  high_contrast: sqliteBooleanSchema.default(false),
  readable_font: sqliteBooleanSchema.default(false),
  home_summary: sqliteBooleanSchema.default(false),
  /** Off by default (notes and collections rule 23). */
  hard_day_mode: sqliteBooleanSchema.default(false),
  resurfacing_daily_limit: z.number().int().min(0).max(RESURFACING_DAILY_LIMIT_MAX).default(1),
  auto_escalate: sqliteBooleanSchema.default(true),
  auto_archive_days: z
    .number()
    .int()
    .min(AUTO_ARCHIVE_DAYS_MIN)
    .max(AUTO_ARCHIVE_DAYS_MAX)
    .default(30),
  quiet_start: localTimeOfDaySchema.nullable().default(null),
  quiet_end: localTimeOfDaySchema.nullable().default(null),
  quiet_allows_important: sqliteBooleanSchema.default(true),
  /** Null follows the device language. */
  locale: supportedLocaleSchema.nullable().default(null),
  ...syncedColumnsShape,
});
export type UserPreferencesRow = z.output<typeof userPreferencesRowSchema>;

/** `resurfacing` is "remember this?" (reminders rule 16); its daily limit is a preference. */
export const notificationTypes = ['commitment', 'bill', 'birthday', 'resurfacing'] as const;
export const notificationTypeSchema = z.enum(notificationTypes);
export type NotificationType = z.infer<typeof notificationTypeSchema>;

export const insistences = ['once', 'until_done'] as const;
export const insistenceSchema = z.enum(insistences);
export type Insistence = z.infer<typeof insistenceSchema>;

export const notificationTones = ['discreet', 'prominent'] as const;
export const notificationToneSchema = z.enum(notificationTones);
export type NotificationTone = z.infer<typeof notificationToneSchema>;

/** Minutes before; up to a week. JSON text on the device, like other list columns. */
export const offsetListSchema = z
  .array(
    z
      .number()
      .int()
      .min(0)
      .max(7 * 24 * 60),
  )
  .max(5);

/** One row per user and type (reminders rules 2, 5, 8 and 11). */
export const notificationSettingsRowSchema = z.object({
  type: notificationTypeSchema,
  enabled: sqliteBooleanSchema.default(true),
  default_offsets: z.union([z.string(), offsetListSchema]).transform((value, context) => {
    let candidate: unknown = value;
    if (typeof value === 'string') {
      try {
        candidate = JSON.parse(value);
      } catch {
        candidate = undefined;
      }
    }
    const parsed = offsetListSchema.safeParse(candidate);
    if (parsed.success) return parsed.data;
    context.addIssue({ code: 'custom', message: 'Expected a JSON list of minutes' });
    return z.NEVER;
  }),
  insistence: insistenceSchema.default('once'),
  repeat_every_minutes: z
    .number()
    .int()
    .min(5)
    .max(24 * 60)
    .default(30),
  tone: notificationToneSchema.default('discreet'),
  /** When all-day items (birthdays) are reminded on their day (reminders rule 20). */
  time_of_day: localTimeOfDaySchema.default('09:00'),
  ...syncedColumnsShape,
});
export type NotificationSettingsRow = z.output<typeof notificationSettingsRowSchema>;
