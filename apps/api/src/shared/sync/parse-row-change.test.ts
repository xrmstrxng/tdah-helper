import { noteRowSchema } from '@recto/contracts';
import { describe, expect, it } from 'vitest';
import { parsePatch, toColumnValues } from './parse-row-change.js';

describe('parsePatch', () => {
  it('returns only the columns that were sent, so defaults never overwrite stored values', () => {
    expect(parsePatch(noteRowSchema, { content: 'new text' })).toEqual({ content: 'new text' });
  });

  it('validates the columns that were sent', () => {
    expect(() => parsePatch(noteRowSchema, { priority: 'urgent' })).toThrow();
  });

  it('ignores columns the schema does not know, such as user_id', () => {
    expect(parsePatch(noteRowSchema, { user_id: 'someone-else', locked: 1 })).toEqual({
      locked: true,
    });
  });
});

describe('toColumnValues', () => {
  it('renames columns and turns timestamps into dates', () => {
    expect(
      toColumnValues({ sort_order: 2, deleted_at: '2026-10-14T12:00:00Z', archived_at: null }),
    ).toEqual({ sortOrder: 2, deletedAt: new Date('2026-10-14T12:00:00Z'), archivedAt: null });
  });

  it('turns snoozed_until into a date too (scheduling rule 20)', () => {
    expect(toColumnValues({ snoozed_until: '2026-11-26T13:00:00Z', skipped: false })).toEqual({
      snoozedUntil: new Date('2026-11-26T13:00:00Z'),
      skipped: false,
    });
  });
});
