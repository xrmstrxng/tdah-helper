import { describe, expect, it } from 'vitest';
import { getNoteKindForCollection } from './note-kind.js';

describe('getNoteKindForCollection (notes and collections rules 4 and 16)', () => {
  it('makes shopping items in any checklist, Grocery and Online included', () => {
    expect(getNoteKindForCollection({ model: 'checklist', systemKey: 'grocery' })).toBe(
      'shopping_item',
    );
    expect(getNoteKindForCollection({ model: 'checklist', systemKey: null })).toBe('shopping_item');
  });

  it('makes ideas in Ideas and artworks in Art', () => {
    expect(getNoteKindForCollection({ model: 'notes', systemKey: 'ideas' })).toBe('idea');
    expect(getNoteKindForCollection({ model: 'notes', systemKey: 'art' })).toBe('artwork');
  });

  it('makes plain notes everywhere else', () => {
    expect(getNoteKindForCollection({ model: 'notes', systemKey: null })).toBe('note');
    expect(getNoteKindForCollection({ model: 'person', systemKey: null })).toBe('note');
    expect(getNoteKindForCollection({ model: 'notes', systemKey: 'inbox' })).toBe('note');
  });
});
