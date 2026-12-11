import { describe, expect, it } from 'vitest';
import type { SchedulableEvent } from '../reminders/notification-plan.js';
import { buildTodayAgenda, calculateCountdown } from './today.js';

const TZ = 'America/Sao_Paulo';
const NOW = new Date('2027-10-14T13:00:00.000Z'); // 10:00 in São Paulo

const event = (
  id: string,
  extra: Partial<SchedulableEvent['schedule']>,
  more: Partial<SchedulableEvent> = {},
): SchedulableEvent => ({
  id,
  noteId: id,
  collectionId: null,
  type: 'commitment',
  schedule: { startsAt: '2027-10-14T18:00:00.000Z', allDay: false, rrule: null, ...extra },
  travelMinutes: null,
  nagUntilDone: false,
  offsets: [],
  records: [],
  doneAt: null,
  ...more,
});
const ids = (items: { eventId: string }[]) => items.map((item) => item.eventId);

describe('buildTodayAgenda', () => {
  const rent = event('rent', {
    startsAt: '2027-10-10T03:00:00.000Z',
    allDay: true,
    rrule: 'FREQ=MONTHLY',
  });
  const dentist = event('dentist', {}, { travelMinutes: 30 });
  const gym = event('gym', { startsAt: '2027-10-14T11:00:00.000Z', rrule: 'FREQ=DAILY' });
  const tomorrow = event('tomorrow', { startsAt: '2027-10-15T12:00:00.000Z' });

  it("shows what is still open from earlier days, and today's items", () => {
    const agenda = buildTodayAgenda([rent, dentist, gym, tomorrow], { now: NOW, timeZone: TZ });
    expect(ids(agenda.overdue)).toEqual(['rent']);
    expect(ids(agenda.today)).toEqual(['gym', 'dentist']);
  });

  it('lists the next open occurrence of each event after today (scheduling rule 26)', () => {
    const agenda = buildTodayAgenda([rent, dentist, gym, tomorrow], { now: NOW, timeZone: TZ });
    // The gym repeats daily but shows once; the rent is overdue and back next month.
    expect(ids(agenda.upcoming)).toEqual(['gym', 'tomorrow', 'rent']);
  });

  it('counts down to the time to leave of the next commitment (scheduling rule 16)', () => {
    const agenda = buildTodayAgenda([dentist, tomorrow], { now: NOW, timeZone: TZ });
    expect(agenda.next?.eventId).toBe('dentist');
    expect(agenda.next && calculateCountdown(agenda.next.leaveAt, NOW)).toEqual({
      hours: 4,
      minutes: 30,
    });
  });

  it('drops what was done or skipped', () => {
    const paid = {
      ...rent,
      records: [
        {
          occursOn: '2027-10-10',
          doneAt: '2027-10-10T15:00:00Z',
          snoozedUntil: null,
          skipped: false,
        },
      ],
    };
    expect(ids(buildTodayAgenda([paid], { now: NOW, timeZone: TZ }).overdue)).toEqual([]);
  });

  it('lists a snoozed occurrence under the day it comes back (scheduling rule 20)', () => {
    const snoozed = {
      ...gym,
      records: [
        {
          occursOn: '2027-10-14',
          doneAt: null,
          snoozedUntil: '2027-10-15T11:00:00.000Z',
          skipped: false,
        },
      ],
    };
    const agenda = buildTodayAgenda([snoozed], { now: NOW, timeZone: TZ });
    expect(ids(agenda.today)).toEqual([]);
    expect(ids(agenda.overdue)).toEqual([]);
    expect(agenda.upcoming[0]?.startsAt.toISOString()).toBe('2027-10-15T11:00:00.000Z');
    expect(agenda.upcoming[0]?.status).toBe('snoozed');
  });
});

describe('calculateCountdown', () => {
  it('rounds up to the next minute', () => {
    expect(calculateCountdown(new Date('2027-10-14T15:15:30.000Z'), NOW)).toEqual({
      hours: 2,
      minutes: 16,
    });
    expect(calculateCountdown(new Date('2027-10-14T12:00:00.000Z'), NOW)).toEqual({
      hours: 0,
      minutes: 0,
    });
  });
});
