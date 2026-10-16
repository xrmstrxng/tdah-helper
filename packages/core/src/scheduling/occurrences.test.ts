import { describe, expect, it } from 'vitest';
import { calculateLocalDayStart } from './local-time.js';
import { assertOccursOn, listOccurrences, type EventSchedule } from './occurrences.js';
import { formatRecurrenceRule, parseRecurrenceRule } from './recurrence-rule.js';

const TZ = 'America/Sao_Paulo';
const year2027 = { from: { year: 2027, month: 1, day: 1 }, to: { year: 2027, month: 12, day: 31 } };
const days = (schedule: EventSchedule, range = year2027) =>
  listOccurrences(schedule, range, TZ).map((occurrence) => occurrence.occursOn);
const codeOf = (run: () => unknown) => {
  try {
    run();
    return 'ok';
  } catch (error) {
    return (error as { code: string }).code;
  }
};

describe('monthly on the 31st (scheduling rule 7, Phase 4 acceptance)', () => {
  const rent: EventSchedule = {
    startsAt: '2027-01-31T12:00:00.000Z',
    allDay: false,
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=31',
  };

  it('falls on Feb 28, Apr 30 and the other last days', () => {
    expect(days(rent).slice(0, 4)).toEqual([
      '2027-01-31',
      '2027-02-28',
      '2027-03-31',
      '2027-04-30',
    ]);
  });

  it('falls on Feb 29 in a leap year', () => {
    const leap = { from: { year: 2028, month: 2, day: 1 }, to: { year: 2028, month: 2, day: 29 } };
    expect(days(rent, leap)).toEqual(['2028-02-29']);
  });

  it('keeps the local time of day: 9:00 in São Paulo is 12:00 UTC', () => {
    const [first] = listOccurrences(rent, year2027, TZ);
    expect(first?.startsAt.toISOString()).toBe('2027-01-31T12:00:00.000Z');
  });
});

describe('the options the app offers (rule 6)', () => {
  it('repeats weekly on chosen days, every N weeks', () => {
    const gym = {
      startsAt: '2027-01-04T21:00:00.000Z',
      allDay: false,
      rrule: 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE',
    };
    const january = {
      from: { year: 2027, month: 1, day: 1 },
      to: { year: 2027, month: 1, day: 31 },
    };
    expect(days(gym, january)).toEqual(['2027-01-04', '2027-01-06', '2027-01-18', '2027-01-20']);
  });

  it('repeats on the last Friday of the month', () => {
    const review = {
      startsAt: '2027-01-29T13:00:00.000Z',
      allDay: false,
      rrule: 'FREQ=MONTHLY;BYDAY=-1FR',
    };
    expect(days(review).slice(0, 3)).toEqual(['2027-01-29', '2027-02-26', '2027-03-26']);
  });

  it('stops after a count or on an end date', () => {
    const daily = {
      startsAt: '2027-01-01T12:00:00.000Z',
      allDay: true,
      rrule: 'FREQ=DAILY;COUNT=3',
    };
    expect(days(daily)).toEqual(['2027-01-01', '2027-01-02', '2027-01-03']);
    const until = { ...daily, rrule: 'FREQ=DAILY;UNTIL=20270102' };
    expect(days(until)).toEqual(['2027-01-01', '2027-01-02']);
  });

  it('moves a yearly Feb 29 to Feb 28 in other years (rule 15)', () => {
    const birthday = { startsAt: '2024-02-29T03:00:00.000Z', allDay: true, rrule: 'FREQ=YEARLY' };
    expect(days(birthday)).toEqual(['2027-02-28']);
  });

  it('has a single occurrence without a rule', () => {
    const once = { startsAt: '2027-03-10T15:00:00.000Z', allDay: false, rrule: null };
    expect(days(once)).toEqual(['2027-03-10']);
  });
});

describe('parseRecurrenceRule (rule 5)', () => {
  it('reads and writes back what the picker builds', () => {
    for (const text of [
      'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,FR',
      'FREQ=MONTHLY;BYDAY=-1FR',
      'FREQ=YEARLY;COUNT=5',
    ]) {
      expect(formatRecurrenceRule(parseRecurrenceRule(text))).toBe(text);
    }
  });

  it('refuses what the app does not offer with INVALID_RECURRENCE_RULE', () => {
    for (const text of [
      'FREQ=HOURLY',
      'FREQ=DAILY;BYSETPOS=1',
      'FREQ=DAILY;COUNT=2;UNTIL=20270101',
      'FREQ=MONTHLY;BYMONTHDAY=32',
      'nonsense',
    ]) {
      expect(
        codeOf(() => parseRecurrenceRule(text)),
        text,
      ).toBe('INVALID_RECURRENCE_RULE');
    }
  });
});

describe('assertOccursOn (rule 11)', () => {
  const weekly = { startsAt: '2027-01-04T12:00:00.000Z', allDay: false, rrule: 'FREQ=WEEKLY' };

  it('accepts a day of the series and refuses another with OCCURRENCE_NOT_IN_SERIES', () => {
    expect(
      codeOf(() => {
        assertOccursOn(weekly, '2027-01-11', TZ);
      }),
    ).toBe('ok');
    expect(
      codeOf(() => {
        assertOccursOn(weekly, '2027-01-12', TZ);
      }),
    ).toBe('OCCURRENCE_NOT_IN_SERIES');
  });
});

describe('calculateLocalDayStart', () => {
  it('is midnight in the user timezone, not in UTC', () => {
    const lateEvening = new Date('2027-01-11T02:30:00.000Z'); // 23:30 on Jan 10 in São Paulo
    expect(calculateLocalDayStart(lateEvening, TZ, 1).toISOString()).toBe(
      '2027-01-11T03:00:00.000Z',
    );
  });
});
