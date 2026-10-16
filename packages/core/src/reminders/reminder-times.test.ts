import { describe, expect, it } from 'vitest';
import { calculateLeaveTime, calculateReminderTime } from './reminder-times.js';

const TZ = 'America/Sao_Paulo';
const dentist = {
  startsAt: new Date('2027-10-15T18:00:00.000Z'), // 15:00 in São Paulo
  occursOn: '2027-10-15',
  allDay: false,
  travelMinutes: 40,
};

describe('reminder times (reminders rules 1 and 4, Phase 4 acceptance)', () => {
  it('leave time equals start minus travel minus offset', () => {
    expect(calculateLeaveTime(dentist.startsAt, 40).toISOString()).toBe('2027-10-15T17:20:00.000Z');
    expect(calculateReminderTime(dentist, 15, TZ).toISOString()).toBe('2027-10-15T17:05:00.000Z');
  });

  it('counts back from the start when there is no travel time', () => {
    expect(calculateReminderTime({ ...dentist, travelMinutes: null }, 60, TZ).toISOString()).toBe(
      '2027-10-15T17:00:00.000Z',
    );
  });

  it('counts back from 9:00 on the day of an all-day event', () => {
    const bill = { ...dentist, allDay: true, travelMinutes: null };
    expect(calculateReminderTime(bill, 0, TZ).toISOString()).toBe('2027-10-15T12:00:00.000Z');
    expect(calculateReminderTime(bill, 24 * 60, TZ).toISOString()).toBe('2027-10-14T12:00:00.000Z');
  });
});
