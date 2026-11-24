import { describe, expect, it } from 'vitest';
import { orderForDay } from './day-order.js';

const items = Array.from({ length: 12 }, (_, index) => ({ id: `note-${String(index)}` }));

describe('orderForDay', () => {
  it('keeps every item and the same order all day (rule 23)', () => {
    const morning = orderForDay(items, '2026-11-24');
    expect(orderForDay(items, '2026-11-24')).toEqual(morning);
    expect([...morning].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
      [...items].sort((a, b) => a.id.localeCompare(b.id)),
    );
  });

  it('changes the order from one day to the next', () => {
    expect(orderForDay(items, '2026-11-25')).not.toEqual(orderForDay(items, '2026-11-24'));
  });
});
