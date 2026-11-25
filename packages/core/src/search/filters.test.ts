import { describe, expect, it } from 'vitest';
import { hasAnyFilter, matchesFilters, type FilterableNote } from './filters.js';

// Wednesday 2026-11-25, noon in São Paulo.
const options = { now: new Date('2026-11-25T15:00:00Z'), timeZone: 'America/Sao_Paulo' };

const note = (overrides: Partial<FilterableNote>): FilterableNote => ({
  id: 'n',
  collectionIds: [],
  collectionModels: [],
  tagIds: [],
  startsAt: null,
  doneAt: null,
  ...overrides,
});

describe('matchesFilters (notes and collections rule 43)', () => {
  it('matches everything when nothing is set', () => {
    expect(hasAnyFilter({})).toBe(false);
    expect(matchesFilters(note({}), {}, options)).toBe(true);
  });

  it("needs every collection asked for, and a tag on one of the note's collections", () => {
    const inBoth = note({ collectionIds: ['ana', 'office'], tagIds: ['work'] });
    expect(matchesFilters(inBoth, { collectionIds: ['ana', 'office'] }, options)).toBe(true);
    expect(matchesFilters(inBoth, { collectionIds: ['ana', 'home'] }, options)).toBe(false);
    expect(matchesFilters(inBoth, { tagId: 'work' }, options)).toBe(true);
    expect(matchesFilters(inBoth, { tagId: 'family' }, options)).toBe(false);
  });

  it('reads days in the local time zone', () => {
    // 23:30 in São Paulo on the 25th is already the 26th in UTC.
    const lateTonight = note({ startsAt: new Date('2026-11-26T02:30:00Z') });
    expect(matchesFilters(lateTonight, { day: 'today' }, options)).toBe(true);
    expect(matchesFilters(lateTonight, { day: 'tomorrow' }, options)).toBe(false);
    const inSixDays = note({ startsAt: new Date('2026-12-01T12:00:00Z') });
    expect(matchesFilters(inSixDays, { day: 'week' }, options)).toBe(true);
    expect(matchesFilters(inSixDays, { day: 'today' }, options)).toBe(false);
    const inNineDays = note({ startsAt: new Date('2026-12-04T12:00:00Z') });
    expect(matchesFilters(inNineDays, { day: 'week' }, options)).toBe(false);
    expect(matchesFilters(note({}), { day: 'undated' }, options)).toBe(true);
    expect(matchesFilters(inSixDays, { day: 'undated' }, options)).toBe(false);
  });

  it('tells overdue, pending and done apart; undated notes have no status', () => {
    const past = note({ startsAt: new Date('2026-11-24T13:00:00Z') });
    const ahead = note({ startsAt: new Date('2026-11-27T13:00:00Z') });
    const done = note({ startsAt: new Date('2026-11-24T13:00:00Z'), doneAt: options.now });
    expect(matchesFilters(past, { status: 'overdue' }, options)).toBe(true);
    expect(matchesFilters(past, { status: 'pending' }, options)).toBe(false);
    expect(matchesFilters(ahead, { status: 'pending' }, options)).toBe(true);
    expect(matchesFilters(done, { status: 'done' }, options)).toBe(true);
    expect(matchesFilters(done, { status: 'overdue' }, options)).toBe(false);
    expect(matchesFilters(note({}), { status: 'pending' }, options)).toBe(false);
  });

  it('a profile model matches notes on any page of that model', () => {
    const onAna = note({ collectionIds: ['ana'], collectionModels: ['person'] });
    expect(hasAnyFilter({ profileModel: 'person' })).toBe(true);
    expect(matchesFilters(onAna, { profileModel: 'person' }, options)).toBe(true);
    expect(matchesFilters(onAna, { profileModel: 'place' }, options)).toBe(false);
  });

  it('combines filters with and', () => {
    const anaToday = note({
      collectionIds: ['ana'],
      startsAt: new Date('2026-11-25T18:00:00Z'),
    });
    expect(matchesFilters(anaToday, { collectionIds: ['ana'], day: 'today' }, options)).toBe(true);
    expect(matchesFilters(anaToday, { collectionIds: ['ana'], status: 'done' }, options)).toBe(
      false,
    );
  });
});
