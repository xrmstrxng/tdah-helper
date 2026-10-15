import { z } from 'zod';
import { syncedColumnsShape } from '../sync/columns.js';

/** A user-created label for people and collections (people and tags rule 14). */
export const tagRowSchema = z.object({
  name: z.string().trim().min(1).max(50),
  color: z.string().max(32).nullable().default(null),
  emoji: z.string().max(16).nullable().default(null),
  ...syncedColumnsShape,
});
export type TagRow = z.output<typeof tagRowSchema>;

export const collectionTagRowSchema = z.object({
  collection_id: z.uuid(),
  tag_id: z.uuid(),
  ...syncedColumnsShape,
});
export type CollectionTagRow = z.output<typeof collectionTagRowSchema>;
