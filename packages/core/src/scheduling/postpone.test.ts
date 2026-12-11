import { describe, expect, it } from 'vitest';
import { calculatePostponedUntil } from './postpone.js';

const TZ = 'America/Sao_Paulo';
// A 09:00 appointment in São Paulo.
const item = { startsAt: new Date('2026-11-24T12:00:00.000Z'), allDay: false };

describe('calculatePostponedUntil (scheduling rule 20)', () => {
  it('takes a pick with a time as it is', () => {
    const pick = { startsAt: new Date('2026-11-24T21:30:00.000Z'), allDay: false };
    expect(calculatePostponedUntil(pick, item, TZ).toISOString()).toBe('2026-11-24T21:30:00.000Z');
  });

  it('keeps the item own time of day when only a day is picked', () => {
    // "Tomorrow": the local day start of 2026-11-25.
    const pick = { startsAt: new Date('2026-11-25T03:00:00.000Z'), allDay: true };
    expect(calculatePostponedUntil(pick, item, TZ).toISOString()).toBe('2026-11-25T12:00:00.000Z');
  });

  it('brings an all-day item back at the all-day reminder hour', () => {
    const allDay = { startsAt: new Date('2026-11-24T03:00:00.000Z'), allDay: true };
    const pick = { startsAt: new Date('2026-11-26T03:00:00.000Z'), allDay: true };
    expect(calculatePostponedUntil(pick, allDay, TZ).toISOString()).toBe(
      '2026-11-26T12:00:00.000Z',
    );
  });
});
