import { z } from 'zod';
import {
  isoTimestampSchema,
  jsonObjectTextSchema,
  nullableTimestampSchema,
  sqliteBooleanSchema,
  syncedColumnsShape,
} from '../sync/columns.js';

export const priorities = ['high', 'normal', 'low'] as const;
export const prioritySchema = z.enum(priorities);
export type Priority = z.infer<typeof prioritySchema>;

export const noteKinds = ['note', 'shopping_item', 'idea', 'artwork'] as const;
export const noteKindSchema = z.enum(noteKinds);
export type NoteKind = z.infer<typeof noteKindSchema>;

export const NOTE_TITLE_MAX = 500;
export const NOTE_CONTENT_MAX = 100_000;
/** Stars a note can be given (notes and collections rule 45). */
export const RATING_MAX = 5;
export const ratingSchema = z.number().int().min(1).max(RATING_MAX);

/** A note row as the device writes it (docs/domain/notes-and-collections.md). */
export const noteRowSchema = z.object({
  kind: noteKindSchema.default('note'),
  title: z.string().max(NOTE_TITLE_MAX).nullable().default(null),
  content: z.string().max(NOTE_CONTENT_MAX).default(''),
  fields: jsonObjectTextSchema.default({}),
  priority: prioritySchema.default('normal'),
  sort_order: z.number().default(0),
  locked: sqliteBooleanSchema.default(false),
  archived_at: nullableTimestampSchema,
  last_touched_at: isoTimestampSchema,
  rating: ratingSchema.nullable().default(null),
  /** The heart (notes and collections rule 47). */
  favorite: sqliteBooleanSchema.default(false),
  ...syncedColumnsShape,
});
export type NoteRow = z.output<typeof noteRowSchema>;

/** A note's membership in a collection. */
export const noteCollectionRowSchema = z.object({
  note_id: z.uuid(),
  collection_id: z.uuid(),
  ...syncedColumnsShape,
});
export type NoteCollectionRow = z.output<typeof noteCollectionRowSchema>;

/** A link between two notes; never from a note to itself (rule 17). */
export const noteLinkRowSchema = z.object({
  from_note_id: z.uuid(),
  to_note_id: z.uuid(),
  ...syncedColumnsShape,
});
export type NoteLinkRow = z.output<typeof noteLinkRowSchema>;
