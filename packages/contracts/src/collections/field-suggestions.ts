import { z } from 'zod';
import { sqliteBooleanSchema, syncedColumnsShape } from '../sync/columns.js';
import { collectionModelSchema } from './collections.js';

export const fieldTypeSchema = z.enum(['text', 'date', 'list', 'number']);
export type FieldType = z.infer<typeof fieldTypeSchema>;

/**
 * A user's own field suggestion: a custom one, or a default switched off (`active: 0`) under
 * the same key (people and tags rule 12). App defaults are read-only on devices.
 */
export const fieldSuggestionRowSchema = z.object({
  model: collectionModelSchema,
  key: z.string().regex(/^[a-z0-9_]{1,40}$/),
  label_key: z.string().max(80).nullable().default(null),
  label: z.string().trim().max(60).nullable().default(null),
  type: fieldTypeSchema,
  group: z.string().max(40).nullable().default(null),
  sort_order: z.number().default(0),
  active: sqliteBooleanSchema.default(true),
  creates_event: sqliteBooleanSchema.default(false),
  ...syncedColumnsShape,
});
export type FieldSuggestionRow = z.output<typeof fieldSuggestionRowSchema>;
