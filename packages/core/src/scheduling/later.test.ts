import { describe, expect, it } from 'vitest';
import { calculateLaterStart } from './later.js';

describe('calculateLaterStart (scheduling rule 25)', () => {
  it('picks the start of the local day three days ahead', () => {
    const now = new Date('2026-11-20T15:00:00Z');
    expect(calculateLaterStart(now, 'America/Sao_Paulo').toISOString()).toBe(
      '2026-11-23T03:00:00.000Z',
    );
  });

  it('counts days in the user timezone, not in UTC', () => {
    // 23:30 on the 20th in São Paulo is already the 21st in UTC.
    const now = new Date('2026-11-21T02:30:00Z');
    expect(calculateLaterStart(now, 'America/Sao_Paulo').toISOString()).toBe(
      '2026-11-23T03:00:00.000Z',
    );
  });
});
