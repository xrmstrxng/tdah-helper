import { describe, expect, it } from 'vitest';
import { findByShortcut, parseShortcuts, resolveShortcuts } from './shortcuts.js';

describe('parseShortcuts (notes and collections rule 20)', () => {
  it('finds collections, people and note links', () => {
    expect(parseShortcuts('Gift for @Ana from #ideas, see [[Ana birthday]]')).toEqual({
      collections: ['ideas'],
      people: ['Ana'],
      noteTitles: ['Ana birthday'],
    });
  });

  it('ignores emails and hashes inside words', () => {
    expect(parseShortcuts('write to ana@example.com about issue#12')).toEqual({
      collections: [],
      people: [],
      noteTitles: [],
    });
  });

  it('lists each shortcut once, ignoring case and accents', () => {
    expect(parseShortcuts('#Compras #compras @José @jose').collections).toEqual(['Compras']);
    expect(parseShortcuts('#Compras #compras @José @jose').people).toEqual(['José']);
  });
});

describe('findByShortcut', () => {
  const people = [
    { id: '1', name: 'Ana Souza' },
    { id: '2', name: 'Bruno Lima' },
    { id: '3', name: 'Bruno Costa' },
  ];

  it('matches a full name written without spaces', () => {
    expect(findByShortcut('AnaSouza', people)?.id).toBe('1');
  });

  it('matches a unique first name, but not an ambiguous one', () => {
    expect(findByShortcut('ana', people)?.id).toBe('1');
    expect(findByShortcut('bruno', people)).toBeUndefined();
  });

  it('matches a multi-word collection typed with hyphens', () => {
    expect(findByShortcut('lista-de-compras', [{ id: 'c', name: 'Lista de compras' }])?.id).toBe(
      'c',
    );
  });
});

describe('resolveShortcuts', () => {
  it('splits known items from names to offer creating (rule 21)', () => {
    const resolved = resolveShortcuts('#ideas #recipes @Ana @Carla [[Trip]] [[Nope]]', {
      collections: [{ id: 'c1', name: 'Ideas' }],
      people: [{ id: 'p1', name: 'Ana' }],
      notes: [{ id: 'n1', name: 'Trip' }],
    });
    expect(resolved).toEqual({
      collectionIds: ['c1'],
      personIds: ['p1'],
      linkedNoteIds: ['n1'],
      unknownCollections: ['recipes'],
      unknownPeople: ['Carla'],
      unknownNoteTitles: ['Nope'],
    });
  });
});
