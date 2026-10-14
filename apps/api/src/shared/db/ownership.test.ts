import { AppError } from '@echodump/contracts';
import { PgDialect, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import { assertOwnedBy, ownedBy } from './ownership.js';

const things = pgTable('things', { id: uuid('id'), userId: uuid('user_id'), title: text('title') });

describe('ownedBy', () => {
  it('filters by user_id with a bound parameter', () => {
    const query = new PgDialect().sqlToQuery(ownedBy(things, 'user-1'));
    expect(query.sql).toBe('"things"."user_id" = $1');
    expect(query.params).toEqual(['user-1']);
  });
});

describe('assertOwnedBy', () => {
  it('accepts the caller’s own row', () => {
    expect(() => {
      assertOwnedBy({ userId: 'user-1' }, 'user-1');
    }).not.toThrow();
  });

  it('accepts a row that does not exist yet', () => {
    expect(() => {
      assertOwnedBy(undefined, 'user-1');
    }).not.toThrow();
  });

  it('rejects someone else’s row with FORBIDDEN', () => {
    expect(() => {
      assertOwnedBy({ userId: 'user-2' }, 'user-1');
    }).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }) as AppError);
  });
});
