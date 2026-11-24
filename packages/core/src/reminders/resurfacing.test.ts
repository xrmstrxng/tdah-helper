import { describe, expect, it } from 'vitest';
import { pickResurfacedNotes, planResurfacing } from './resurfacing.js';

const TZ = 'America/Sao_Paulo';
const pool = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
const ids = (notes: { id: string }[]) => notes.map((note) => note.id);

describe('pickResurfacedNotes (reminders rules 10, 16 and 17)', () => {
  it('never picks more than the daily limit', () => {
    expect(pickResurfacedNotes(pool, '2026-11-24', 2)).toHaveLength(2);
    expect(pickResurfacedNotes(pool, '2026-11-24', 0)).toEqual([]);
    expect(pickResurfacedNotes(pool.slice(0, 1), '2026-11-24', 3)).toHaveLength(1);
  });

  it('shows every note before any comes back (rule 17)', () => {
    const seen: string[] = [];
    for (let day = 1; day <= 3; day += 1) {
      seen.push(...ids(pickResurfacedNotes(pool, `2026-11-0${String(day)}`, 2)));
    }
    // Six picks over three days: five different notes, then the first one again.
    expect(new Set(seen.slice(0, 5)).size).toBe(5);
    expect(seen[5]).toBe(seen[0]);
  });

  it('is the same all day, however often it is asked', () => {
    expect(pickResurfacedNotes(pool, '2026-11-24', 1)).toEqual(
      pickResurfacedNotes(pool, '2026-11-24', 1),
    );
  });
});

describe('planResurfacing', () => {
  const now = new Date('2026-11-24T15:00:00.000Z'); // 12:00 in São Paulo

  it('fires at the chosen time each day, only in the future, within the limit', () => {
    const plan = planResurfacing(pool, {
      now,
      timeZone: TZ,
      dailyLimit: 2,
      timeOfDay: { hour: 9, minute: 0 },
      horizonDays: 2,
    });
    // Today's 9:00 has passed; its second one (12:00) has not, then two a day.
    expect(plan.map((item) => item.fireAt.toISOString())).toEqual(
      [
        '2026-11-24T15:00:00.000Z',
        '2026-11-25T12:00:00.000Z',
        '2026-11-25T15:00:00.000Z',
        '2026-11-26T12:00:00.000Z',
        '2026-11-26T15:00:00.000Z',
      ].filter((time) => new Date(time) > now),
    );
    const perDay = new Map<string, number>();
    for (const item of plan) perDay.set(item.localDate, (perDay.get(item.localDate) ?? 0) + 1);
    for (const count of perDay.values()) expect(count).toBeLessThanOrEqual(2);
  });

  it('plans nothing when the limit is 0 or the pool is empty', () => {
    const options = { now, timeZone: TZ, dailyLimit: 1, timeOfDay: { hour: 9, minute: 0 } };
    expect(planResurfacing(pool, { ...options, dailyLimit: 0 })).toEqual([]);
    expect(planResurfacing([], options)).toEqual([]);
  });
});
