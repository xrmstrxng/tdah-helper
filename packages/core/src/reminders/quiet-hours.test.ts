import { describe, expect, it } from 'vitest';
import { moveOutOfQuietHours, parseTimeOfDay } from './quiet-hours.js';

const TZ = 'America/Sao_Paulo'; // UTC-3
const night = { start: { hour: 22, minute: 0 }, end: { hour: 7, minute: 0 } };

describe('moveOutOfQuietHours (reminders rule 9)', () => {
  it('moves 23:30 to 07:00 the next morning', () => {
    const fireAt = new Date('2026-11-23T02:30:00.000Z'); // 23:30 on the 22nd
    expect(moveOutOfQuietHours(fireAt, night, TZ).toISOString()).toBe('2026-11-23T10:00:00.000Z');
  });

  it('moves 03:00 to 07:00 the same morning', () => {
    const fireAt = new Date('2026-11-23T06:00:00.000Z'); // 03:00 on the 23rd
    expect(moveOutOfQuietHours(fireAt, night, TZ).toISOString()).toBe('2026-11-23T10:00:00.000Z');
  });

  it('leaves times outside the window, and the end itself, alone', () => {
    for (const iso of ['2026-11-23T12:00:00.000Z', '2026-11-23T10:00:00.000Z']) {
      expect(moveOutOfQuietHours(new Date(iso), night, TZ).toISOString()).toBe(iso);
    }
  });

  it('handles a window inside one day', () => {
    const lunch = { start: { hour: 12, minute: 0 }, end: { hour: 13, minute: 30 } };
    const fireAt = new Date('2026-11-23T15:15:00.000Z'); // 12:15
    expect(moveOutOfQuietHours(fireAt, lunch, TZ).toISOString()).toBe('2026-11-23T16:30:00.000Z');
  });
});

describe('parseTimeOfDay', () => {
  it('reads HH:MM and rejects the rest', () => {
    expect(parseTimeOfDay('07:05')).toEqual({ hour: 7, minute: 5 });
    expect(parseTimeOfDay('24:00')).toBeUndefined();
    expect(parseTimeOfDay(null)).toBeUndefined();
  });
});
