import { describe, expect, it } from 'vitest';
import { describeOccurrences } from './occurrence-status.js';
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
