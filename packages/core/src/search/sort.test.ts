import { describe, expect, it } from 'vitest';
import { compareNotes, type SortableNote } from './sort.js';

const at = (iso: string) => new Date(iso);
const notes: Record<string, SortableNote> = {
  oldImportantUndated: {
    lastTouchedAt: at('2026-11-20T10:00Z'),
    startsAt: null,
    priority: 'high',
    rating: null,
  },
  newUndated: {
    lastTouchedAt: at('2026-11-25T10:00Z'),
    startsAt: null,
    priority: 'normal',
    rating: 5,
  },
  soon: {
    lastTouchedAt: at('2026-11-22T10:00Z'),
    startsAt: at('2026-11-26T12:00Z'),
    priority: 'low',
    rating: 3,
  },
  later: {
    lastTouchedAt: at('2026-11-24T10:00Z'),
    startsAt: at('2026-12-02T12:00Z'),
    priority: 'normal',
    rating: null,
  },
};
const order = (by: Parameters<typeof compareNotes>[0]) =>
  Object.entries(notes)
    .sort(([, a], [, b]) => compareNotes(by)(a, b))
    .map(([name]) => name);

describe('compareNotes (notes and collections rule 44)', () => {
  it('recent: newest touched first', () => {
    expect(order('recent')).toEqual(['newUndated', 'later', 'soon', 'oldImportantUndated']);
  });

  it('upcoming: dated notes soonest first, then undated ones newest first', () => {
    expect(order('upcoming')).toEqual(['soon', 'later', 'newUndated', 'oldImportantUndated']);
  });

  it('rating: most stars first, unrated last by recency (rule 45)', () => {
    expect(order('rating')).toEqual(['newUndated', 'soon', 'later', 'oldImportantUndated']);
  });

  it('priority: important first, then as upcoming', () => {
    expect(order('priority')).toEqual(['oldImportantUndated', 'later', 'newUndated', 'soon']);
  });
});
