import { describe, expect, it } from 'vitest';
import { calculateTrashPurgeCutoff } from './purge.js';

describe('calculateTrashPurgeCutoff', () => {
  it('keeps 30 days of Trash (notes and collections rule 25)', () => {
    const now = new Date('2026-10-31T10:00:00Z');
    expect(calculateTrashPurgeCutoff(now).toISOString()).toBe('2026-10-01T10:00:00.000Z');
  });
});
