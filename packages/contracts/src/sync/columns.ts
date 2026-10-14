import { z } from 'zod';

// Rows travel in the device's SQLite format (PowerSync): booleans are 0 or 1, JSON is text,
// timestamps are ISO 8601 strings. These schemas accept that format and output typed values.

export const isoTimestampSchema = z.iso.datetime({ offset: true });

export const nullableTimestampSchema = isoTimestampSchema.nullable().default(null);

/** SQLite has no boolean: 0 and 1 (also accepts true and false). */
export const sqliteBooleanSchema = z
  .union([z.literal(0), z.literal(1), z.boolean()])
  .transform((value) => value === 1 || value === true);

/** A JSON object stored as text on the device. */
export const jsonObjectTextSchema = z
  .union([z.string(), z.record(z.string(), z.unknown())])
  .transform((value, context) => {
    if (typeof value !== 'string') return value;
    try {
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Reported below.
    }
    context.addIssue({ code: 'custom', message: 'Expected a JSON object' });
    return z.NEVER;
  });

/** Columns every synced table has besides `id` and the server-only `user_id`. */
export const syncedColumnsShape = {
  created_at: isoTimestampSchema,
  updated_at: isoTimestampSchema,
  deleted_at: nullableTimestampSchema,
};
