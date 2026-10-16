import type { SearchDocument } from '@echodump/core';
import { parseFields } from './note-fields';
import type { SearchableNoteRow } from './queries';

/** Searchable text of a note: title, content and every field value (MVP scope, search). */
export function toSearchDocument(note: SearchableNoteRow): SearchDocument {
  const fieldValues = Object.values(parseFields(note.fields)).flatMap((value) =>
    Array.isArray(value) ? value.map(String) : typeof value === 'string' ? [value] : [],
  );
  return {
    id: note.id,
    text: [note.title ?? '', note.content ?? '', ...fieldValues].join(' '),
  };
}
