import { describe, expect, it } from 'vitest';
import {
  IOS_PENDING_LIMIT,
  NAG_EVERY_MINUTES,
  PENDING_SAFETY_MARGIN,
  planNotifications,
  type SchedulableEvent,
} from './notification-plan.js';

const TZ = 'America/Sao_Paulo';
const NOW = new Date('2027-10-14T13:00:00.000Z'); // Thursday 10:00 in São Paulo

const event = (extra: Partial<SchedulableEvent> = {}): SchedulableEvent => ({
  id: 'e1',
  noteId: 'n1',
  collectionId: null,
  type: 'commitment',
  schedule: { startsAt: '2027-10-15T18:00:00.000Z', allDay: false, rrule: null },
  travelMinutes: null,
  nagUntilDone: false,
  offsets: [60],
  records: [],
  doneAt: null,
  ...extra,
});
const fireTimes = (events: SchedulableEvent[], now = NOW) =>
  planNotifications(events, { now, timeZone: TZ }).map((item) => item.fireAt.toISOString());

describe('planNotifications (reminders rules 3, 5, 12 to 14, Phase 4 acceptance)', () => {
  it('never schedules more than the limit, keeping the soonest', () => {
    const daily = event({
      schedule: { startsAt: '2027-10-14T14:00:00.000Z', allDay: false, rrule: 'FREQ=DAILY' },
      offsets: [0, 10, 30],
    });
    const plan = planNotifications([daily, { ...daily, id: 'e2' }], { now: NOW, timeZone: TZ });
    expect(plan).toHaveLength(IOS_PENDING_LIMIT - PENDING_SAFETY_MARGIN);
    const times = plan.map((item) => item.fireAt.getTime());
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it('fires each reminder before the time to leave', () => {
    expect(fireTimes([event({ travelMinutes: 30, offsets: [0, 15] })])).toEqual([
      '2027-10-15T17:15:00.000Z',
      '2027-10-15T17:30:00.000Z',
    ]);
  });

  it('fires nothing for a done or skipped occurrence, and at the end of a snooze', () => {
    const weekly = {
      startsAt: '2027-10-15T18:00:00.000Z',
      allDay: false,
      rrule: 'FREQ=WEEKLY;COUNT=2',
    };
    const record = { occursOn: '2027-10-15', doneAt: null, snoozedUntil: null, skipped: false };
    expect(
      fireTimes([
        event({ schedule: weekly, records: [{ ...record, doneAt: '2027-10-14T12:00:00Z' }] }),
      ]),
    ).toEqual(['2027-10-22T17:00:00.000Z']);
    expect(
      fireTimes([event({ schedule: weekly, records: [{ ...record, skipped: true }] })]),
    ).toEqual(['2027-10-22T17:00:00.000Z']);
    const snoozed = [{ ...record, snoozedUntil: '2027-10-16T12:00:00.000Z' }];
    expect(fireTimes([event({ schedule: weekly, records: snoozed })])[0]).toBe(
      '2027-10-16T12:00:00.000Z',
    );
  });

  it('skips reminders whose time already passed', () => {
    expect(fireTimes([event()], new Date('2027-10-15T17:30:00.000Z'))).toEqual([]);
  });

  it('keeps nagging an overdue occurrence until it is done (rule 5)', () => {
    const overdue = event({
      nagUntilDone: true,
      offsets: [],
      schedule: { startsAt: '2027-10-14T12:00:00.000Z', allDay: false, rrule: null },
    });
    const times = fireTimes([overdue]);
    expect(times[0]).toBe('2027-10-14T13:30:00.000Z');
    expect(new Date(times[1] ?? '').getTime() - new Date(times[0] ?? '').getTime()).toBe(
      NAG_EVERY_MINUTES * 60_000,
    );
    expect(fireTimes([{ ...overdue, doneAt: '2027-10-14T12:30:00.000Z' }])).toEqual([]);
  });
});
