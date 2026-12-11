import { describe, expect, it } from 'vitest';
import { completeMention, findMentionQuery, suggestPeople } from './mention-autocomplete.js';

const people = [
  { id: 'leo', name: 'Léo' },
  { id: 'lena', name: 'Lena' },
  { id: 'ana', name: 'Ana Souza' },
  { id: 'leandro', name: 'leandro' },
];

describe('"@" autocomplete (notes and collections rule 46)', () => {
  it('finds the @word right before the cursor, at the start or after a space', () => {
    expect(findMentionQuery('almoço com @le', 14)).toEqual({ start: 11, end: 14, text: 'le' });
    expect(findMentionQuery('@', 1)).toEqual({ start: 0, end: 1, text: '' });
    expect(findMentionQuery('mail@x', 6)).toBeUndefined();
    expect(findMentionQuery('@leo depois', 11)).toBeUndefined();
  });

  it('suggests names starting with the letters, A to Z, ignoring accents and case', () => {
    expect(suggestPeople('le', people).map((person) => person.id)).toEqual([
      'leandro',
      'lena',
      'leo',
    ]);
    expect(suggestPeople('LÉ', people).map((person) => person.id)).toEqual([
      'leandro',
      'lena',
      'leo',
    ]);
    expect(suggestPeople('', people)).toHaveLength(4);
    expect(suggestPeople('zz', people)).toEqual([]);
  });

  it('completes the name without the @ and leaves the cursor after a space', () => {
    const query = findMentionQuery('almoço com @le amanhã', 14);
    if (!query) throw new Error('no query');
    expect(completeMention('almoço com @le amanhã', query, 'Léo')).toEqual({
      text: 'almoço com Léo  amanhã',
      cursor: 15,
    });
  });
});
