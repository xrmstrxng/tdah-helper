import {
  artworkFieldsSchema,
  ideaFieldsSchema,
  jsonObjectTextSchema,
  shoppingItemFieldsSchema,
  type ArtworkFields,
  type IdeaFields,
  type ShoppingItemFields,
} from '@echodump/contracts';

/** Stored fields are JSON text; anything unreadable counts as no fields yet. */
export function parseFields(text: string | null): Record<string, unknown> {
  return jsonObjectTextSchema.catch({}).parse(text ?? '{}');
}

/** What a list row shows next to the text, by kind (notes and collections rule 5). */
export type NoteFieldsView =
  | { kind: 'note' }
  | { kind: 'idea'; fields: IdeaFields }
  | { kind: 'artwork'; fields: ArtworkFields }
  | { kind: 'shopping_item'; fields: ShoppingItemFields };

export function getNoteFieldsView(kind: string, fieldsText: string | null): NoteFieldsView {
  const fields = parseFields(fieldsText);
  if (kind === 'idea') return { kind, fields: ideaFieldsSchema.parse(fields) };
  if (kind === 'artwork') return { kind, fields: artworkFieldsSchema.parse(fields) };
  if (kind === 'shopping_item') return { kind, fields: shoppingItemFieldsSchema.parse(fields) };
  return { kind: 'note' };
}

/** The next value in a fixed cycle; one tap moves a status forward and wraps around. */
export function getNextValue<Value>(values: readonly Value[], current: Value): Value {
  const index = values.indexOf(current);
  return values[(index + 1) % values.length] ?? current;
}
