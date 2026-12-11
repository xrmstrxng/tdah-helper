import { describe, expect, it } from 'vitest';
import { buildMonthGrid, getMonthBounds, shiftMonth } from './month-grid.js';

describe('buildMonthGrid', () => {
  it('starts on Sunday and pads other months with null (mood rule 5)', () => {
    // November 2026 starts on a Sunday and has 30 days.
    const weeks = buildMonthGrid({ year: 2026, month: 11 });
    expect(weeks).toHaveLength(5);
    expect(weeks[0]?.[0]).toBe('2026-11-01');
    expect(weeks[4]).toEqual(['2026-11-29', '2026-11-30', null, null, null, null, null]);
  });

  it('pads the start when the month begins mid-week', () => {
    // December 2026 starts on a Tuesday.
    const [first] = buildMonthGrid({ year: 2026, month: 12 });
    expect(first).toEqual([
      null,
      null,
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ]);
  });

  it('knows leap years', () => {
    expect(getMonthBounds({ year: 2028, month: 2 })).toEqual({
      first: '2028-02-01',
      last: '2028-02-29',
    });
  });
});

describe('shiftMonth', () => {
  it('crosses years both ways', () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  });
});
