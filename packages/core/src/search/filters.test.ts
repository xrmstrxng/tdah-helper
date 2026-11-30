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
  allDay: false,
  doneAt: null,
  rating: null,
  ...overrides,
});

describe('matchesFilters (notes and collections rule 43)', () => {
  it('matches everything when nothing is set', () => {
    expect(hasAnyFilter({})).toBe(false);
    expect(hasAnyFilter({ collectionIds: [] })).toBe(false);
    expect(matchesFilters(note({}), {}, options)).toBe(true);
  });

  it('"where" is one or: any picked collection, or any page of a picked model', () => {
    const onLeo = note({ collectionIds: ['leo'], collectionModels: ['person'] });
    const inLisbon = note({ collectionIds: ['lisboa'], collectionModels: ['place'] });
    const loose = note({ collectionIds: ['work'], collectionModels: ['notes'] });
    const leoOrLisbon = { collectionIds: ['leo', 'lisboa'] };
    expect(matchesFilters(onLeo, leoOrLisbon, options)).toBe(true);
    expect(matchesFilters(inLisbon, leoOrLisbon, options)).toBe(true);
    expect(matchesFilters(loose, leoOrLisbon, options)).toBe(false);
    const allPeopleOrLisbon = { profileModels: ['person'], collectionIds: ['lisboa'] };
    expect(matchesFilters(onLeo, allPeopleOrLisbon, options)).toBe(true);
    expect(matchesFilters(inLisbon, allPeopleOrLisbon, options)).toBe(true);
    expect(matchesFilters(loose, allPeopleOrLisbon, options)).toBe(false);
  });

  it("a tag matches through any of the note's collections, any of the picked tags", () => {
    const tagged = note({ collectionIds: ['ana'], tagIds: ['work'] });
    expect(matchesFilters(tagged, { tagIds: ['family', 'work'] }, options)).toBe(true);
    expect(matchesFilters(tagged, { tagIds: ['family'] }, options)).toBe(false);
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
    // An all-day note for today (midnight in São Paulo) is still pending at noon (rule 32).
    const todayAllDay = note({ startsAt: new Date('2026-11-25T03:00:00Z'), allDay: true });
    expect(matchesFilters(todayAllDay, { status: 'pending' }, options)).toBe(true);
    expect(matchesFilters(todayAllDay, { status: 'overdue' }, options)).toBe(false);
  });

  it('picked star counts match exactly and leave unrated notes out (rule 45)', () => {
    expect(matchesFilters(note({ rating: 4 }), { ratings: [3, 4] }, options)).toBe(true);
    expect(matchesFilters(note({ rating: 2 }), { ratings: [3, 4] }, options)).toBe(false);
    expect(matchesFilters(note({}), { ratings: [1] }, options)).toBe(false);
    expect(hasAnyFilter({ ratings: [] })).toBe(false);
  });

  it('combines the dimensions with and', () => {
    const leoToday = note({
      collectionIds: ['leo'],
      collectionModels: ['person'],
      startsAt: new Date('2026-11-25T18:00:00Z'),
    });
    expect(matchesFilters(leoToday, { collectionIds: ['leo'], day: 'today' }, options)).toBe(true);
    expect(matchesFilters(leoToday, { collectionIds: ['leo'], status: 'done' }, options)).toBe(
      false,
    );
  });
});
