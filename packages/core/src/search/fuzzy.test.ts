import { describe, expect, it } from 'vitest';
import { calculateEditDistance, searchDocuments } from './fuzzy.js';

const documents = [
  { id: 'birthday', text: 'Aniversário da Ana sábado' },
  { id: 'bread', text: 'Comprar pão e café' },
  { id: 'gift', text: 'Ideia de presente: livro de receitas' },
];

const idsFor = (query: string) => searchDocuments(query, documents).map((result) => result.id);

describe('searchDocuments', () => {
  it('finds "aniversário" when typing without the accent (Phase 3 acceptance)', () => {
    expect(idsFor('aniversario')).toEqual(['birthday']);
  });

  it('finds it with one typo (Phase 3 acceptance)', () => {
    expect(idsFor('aniversrio')).toEqual(['birthday']);
    expect(idsFor('anivresario')).toEqual(['birthday']);
  });

  it('matches while still typing a word', () => {
    expect(idsFor('presen')).toEqual(['gift']);
  });

  it('requires every word of the query', () => {
    expect(idsFor('pão café')).toEqual(['bread']);
    expect(idsFor('pão livro')).toEqual([]);
  });

  it('keeps short words exact, so "ana" does not match "pão"', () => {
    expect(idsFor('cafe')).toEqual(['bread']);
    expect(idsFor('ann')).toEqual([]);
  });

  it('ranks exact words above typo matches', () => {
    const results = searchDocuments('livro', [
      { id: 'typo', text: 'livor' },
      { id: 'exact', text: 'livro' },
    ]);
    expect(results.map((result) => result.id)).toEqual(['exact', 'typo']);
  });

  it('returns nothing for an empty query', () => {
    expect(idsFor('   ')).toEqual([]);
  });
});

describe('calculateEditDistance', () => {
  it('counts insertions, deletions, substitutions and swaps as one edit each', () => {
    expect(calculateEditDistance('abcd', 'abcd', 2)).toBe(0);
    expect(calculateEditDistance('abcd', 'abd', 2)).toBe(1);
    expect(calculateEditDistance('abcd', 'abxd', 2)).toBe(1);
    expect(calculateEditDistance('abcd', 'acbd', 2)).toBe(1);
  });

  it('stops early beyond the limit', () => {
    expect(calculateEditDistance('abcdefgh', 'zzzzzzzz', 1)).toBe(2);
  });
});
