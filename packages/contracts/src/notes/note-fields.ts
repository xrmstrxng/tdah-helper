import { z } from 'zod';

// Kind specific `fields` (notes and collections rule 5). Each schema fills its defaults, so a
// note read before any field was set still parses.

export const ideaStatuses = ['idea', 'want', 'doing', 'done'] as const;
export const ideaStatusSchema = z.enum(ideaStatuses);
export type IdeaStatus = z.infer<typeof ideaStatusSchema>;

export const ideaFieldsSchema = z.object({ status: ideaStatusSchema.catch('idea') });
export type IdeaFields = z.output<typeof ideaFieldsSchema>;

export const artworkTypes = ['series', 'film', 'music', 'book'] as const;
export const artworkTypeSchema = z.enum(artworkTypes);
export type ArtworkType = z.infer<typeof artworkTypeSchema>;

/** Want to watch, read or listen; in progress; finished. No rating in the MVP. */
export const artworkStatuses = ['want', 'doing', 'done'] as const;
export const artworkStatusSchema = z.enum(artworkStatuses);
export type ArtworkStatus = z.infer<typeof artworkStatusSchema>;

export const artworkFieldsSchema = z.object({
  type: artworkTypeSchema.nullable().catch(null),
  status: artworkStatusSchema.catch('want'),
});
export type ArtworkFields = z.output<typeof artworkFieldsSchema>;

export const shoppingItemFieldsSchema = z.object({
  checked: z.boolean().catch(false),
});
export type ShoppingItemFields = z.output<typeof shoppingItemFieldsSchema>;
