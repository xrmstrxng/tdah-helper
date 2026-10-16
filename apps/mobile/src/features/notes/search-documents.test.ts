import { searchDocuments } from '@echodump/core';
import type { SearchableNoteRow } from './queries';
import { toSearchDocument } from './search-documents';

const note = (id: string, extra: Partial<SearchableNoteRow>): SearchableNoteRow => ({
  id,
  title: null,
  content: '',
  kind: 'note',
  fields: '{}',
  ...extra,
});

const notes = [
  note('birthday', { title: 'Aniversário da Ana', content: 'sábado' }),
  note('gift', { kind: 'artwork', content: 'A book', fields: '{"type":"book","status":"want"}' }),
  note('other', { content: 'call the bank' }),
];
const documents = notes.map(toSearchDocument);

describe('offline search (Phase 3 acceptance)', () => {
  it('finds "aniversário" by "aniversario" and with one typo', () => {
    expect(searchDocuments('aniversario', documents).map((r) => r.id)).toEqual(['birthday']);
    expect(searchDocuments('anivesario', documents).map((r) => r.id)).toEqual(['birthday']);
  });

  it('searches field values too', () => {
    expect(searchDocuments('want', documents).map((r) => r.id)).toEqual(['gift']);
  });
});
