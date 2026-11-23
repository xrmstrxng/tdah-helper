import { describe, expect, it } from 'vitest';
import {
  calculateSnoozedUntil,
  describeOccurrences,
  findCurrentOccurrence,
} from './occurrence-status.js';
import { listOccurrences } from './occurrences.js';

const TZ = 'America/Sao_Paulo';
const bill = { startsAt: '2027-10-10T12:00:00.000Z', allDay: true, rrule: 'FREQ=MONTHLY' };
const range = { from: { year: 2027, month: 10, day: 1 }, to: { year: 2027, month: 12, day: 31 } };
const occurrences = listOccurrences(bill, range, TZ);
const statuses = (
  records: Parameters<typeof describeOccurrences>[1],
  now = new Date('2027-10-11T12:00:00Z'),
) =>
  describeOccurrences(occurrences, records, { now, eventDoneAt: null, isRepeating: true }).map(
    (state) => `${state.occursOn}:${state.status}`,
  );
const record = (
  occursOn: string,
  extra: Partial<Parameters<typeof describeOccurrences>[1][number]>,
) => ({
  occursOn,
  doneAt: null,
  snoozedUntil: null,
  skipped: false,
  ...extra,
});

describe('describeOccurrences (scheduling rules 9 to 12, Phase 4 acceptance)', () => {
  it('marking October done does not affect November', () => {
    expect(statuses([record('2027-10-10', { doneAt: '2027-10-10T15:00:00Z' })])).toEqual([
      '2027-10-10:done',
      '2027-11-10:pending',
      '2027-12-10:pending',
    ]);
  });

  it('skipping one occurrence keeps the series', () => {
    expect(statuses([record('2027-11-10', { skipped: true })])).toEqual([
      '2027-10-10:pending',
      '2027-11-10:skipped',
      '2027-12-10:pending',
    ]);
  });

  it('a snooze lasts until its time, then the occurrence is pending again', () => {
    const snoozed = [record('2027-10-10', { snoozedUntil: '2027-10-12T12:00:00Z' })];
    expect(statuses(snoozed)[0]).toBe('2027-10-10:snoozed');
    expect(statuses(snoozed, new Date('2027-10-13T00:00:00Z'))[0]).toBe('2027-10-10:pending');
  });

  it('a non-repeating event uses its own done_at (rule 12)', () => {
    const [once] = listOccurrences({ ...bill, rrule: null }, range, TZ);
    const [state] = describeOccurrences(once ? [once] : [], [], {
      now: new Date('2027-10-11T00:00:00Z'),
      eventDoneAt: '2027-10-10T15:00:00Z',
      isRepeating: false,
    });
    expect(state?.status).toBe('done');
  });
});

describe('findCurrentOccurrence', () => {
  const now = new Date('2027-11-15T12:00:00Z');
  const describe3 = (records: Parameters<typeof describeOccurrences>[1]) =>
    describeOccurrences(occurrences, records, { now, eventDoneAt: null, isRepeating: true });

  it('shows an unpaid October before November', () => {
    expect(findCurrentOccurrence(describe3([]), now)?.occursOn).toBe('2027-10-10');
  });

  it('moves on to the next one once the overdue ones are done or skipped', () => {
    const states = describe3([
      record('2027-10-10', { doneAt: '2027-10-10T15:00:00Z' }),
      record('2027-11-10', { skipped: true }),
    ]);
    expect(findCurrentOccurrence(states, now)?.occursOn).toBe('2027-12-10');
  });

  it('snoozes to the same time tomorrow, not 24 hours from the tap (rule 20)', () => {
    const tap = new Date('2027-11-16T02:00:00.000Z'); // 23:00 on the 15th in São Paulo
    const startsAt = new Date('2027-11-15T18:00:00.000Z'); // 15:00
    expect(
      calculateSnoozedUntil({
        now: tap,
        startsAt,
        allDay: false,
        timeZone: 'America/Sao_Paulo',
      }).toISOString(),
    ).toBe('2027-11-16T18:00:00.000Z');
  });

  it('snoozes an all-day item to the all-day reminder hour tomorrow', () => {
    const tap = new Date('2027-11-15T15:00:00.000Z');
    const startsAt = new Date('2027-11-15T03:00:00.000Z');
    expect(
      calculateSnoozedUntil({
        now: tap,
        startsAt,
        allDay: true,
        timeZone: 'America/Sao_Paulo',
      }).toISOString(),
    ).toBe('2027-11-16T12:00:00.000Z');
  });
});
