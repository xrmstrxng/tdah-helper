import { z } from 'zod';
import { prioritySchema } from '../notes/notes.js';
import { jsonObjectTextSchema, sqliteBooleanSchema, syncedColumnsShape } from '../sync/columns.js';

export const collectionModels = ['notes', 'checklist', 'person', 'pet', 'place'] as const;
export const collectionModelSchema = z.enum(collectionModels);
export type CollectionModel = z.infer<typeof collectionModelSchema>;

/** Models whose collections are one thing with a profile page: shown under "About" on capture. */
export const profileModels = [
  'person',
  'pet',
  'place',
] as const satisfies readonly CollectionModel[];
export type ProfileModel = (typeof profileModels)[number];

export function isProfileModel(model: string | null | undefined): model is ProfileModel {
  return (profileModels as readonly (string | null | undefined)[]).includes(model);
}

export const systemCollectionKeys = [
  'inbox',
  'ideas',
  'shopping',
  'grocery',
  'online',
  'art',
] as const;
export const systemCollectionKeySchema = z.enum(systemCollectionKeys);
export type SystemCollectionKey = z.infer<typeof systemCollectionKeySchema>;

/** A collection row as the device writes it. `system_key` is set by the server only. */
export const collectionRowSchema = z.object({
  parent_id: z.uuid().nullable().default(null),
  model: collectionModelSchema.default('notes'),
  /** Null for system collections until the user renames them (the app shows a translation). */
  name: z.string().trim().max(100).nullable().default(null),
  emoji: z.string().max(16).nullable().default(null),
  color: z.string().max(32).nullable().default(null),
  fields: jsonObjectTextSchema.default({}),
  default_priority: prioritySchema.nullable().default(null),
  sort_order: z.number().default(0),
  pinned: sqliteBooleanSchema.default(false),
  comfort: sqliteBooleanSchema.default(false),
  resurfacing: sqliteBooleanSchema.default(false),
  offline_attachments: sqliteBooleanSchema.default(false),
  locked: sqliteBooleanSchema.default(false),
  ...syncedColumnsShape,
});
export type CollectionRow = z.output<typeof collectionRowSchema>;
