import { describe, expect, it } from 'vitest';
import { collectionRowSchema } from '../collections/collections.js';
import { syncUploadRequestSchema } from '../sync/sync.js';
import { noteRowSchema } from './notes.js';

const now = '2026-10-14T12:00:00.000Z';
const timestamps = { created_at: now, updated_at: now, last_touched_at: now };

describe('noteRowSchema', () => {
  it('fills defaults so a note needs only content (notes rule 1)', () => {
    expect(noteRowSchema.parse({ ...timestamps, content: 'buy milk' })).toMatchObject({
      kind: 'note',
      title: null,
      priority: 'normal',
      fields: {},
      locked: false,
      deleted_at: null,
    });
  });

  it('reads SQLite booleans and JSON text', () => {
    const row = noteRowSchema.parse({ ...timestamps, locked: 1, fields: '{"status":"idea"}' });
    expect(row.locked).toBe(true);
    expect(row.fields).toEqual({ status: 'idea' });
  });

  it('rejects malformed JSON fields and unknown priorities', () => {
    expect(noteRowSchema.safeParse({ ...timestamps, fields: '[1]' }).success).toBe(false);
    expect(noteRowSchema.safeParse({ ...timestamps, priority: 'urgent' }).success).toBe(false);
  });

  it('requires ISO timestamps with an offset', () => {
    expect(noteRowSchema.safeParse({ ...timestamps, created_at: 'yesterday' }).success).toBe(false);
  });
});

describe('collectionRowSchema', () => {
  it('accepts a system collection without a name', () => {
    expect(
      collectionRowSchema.parse({ created_at: now, updated_at: now, model: 'checklist' }).name,
    ).toBeNull();
  });
});

describe('syncUploadRequestSchema', () => {
  it('caps a batch at 100 operations', () => {
    const operation = { op: 'PUT', table: 'notes', id: '0192f5c4-7d1e-7b31-9a51-1d2c3e4f5a6b' };
    expect(
      syncUploadRequestSchema.safeParse({ operations: Array(101).fill(operation) }).success,
    ).toBe(false);
  });
});
