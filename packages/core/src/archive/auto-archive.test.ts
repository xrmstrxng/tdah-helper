import { describe, expect, it } from 'vitest';
import { selectNotesToArchive, type ArchiveCandidate } from './auto-archive.js';

const now = new Date('2026-10-31T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

function note(overrides: Partial<ArchiveCandidate>): ArchiveCandidate {
  return {
    id: 'n',
    lastTouchedAt: daysAgo(31),
    archivedAt: null,
    deletedAt: null,
    isInInbox: true,
    ...overrides,
  };
}

const select = (notes: ArchiveCandidate[], autoArchiveDays = 30) =>
  selectNotesToArchive(notes, { now, autoArchiveDays });

describe('selectNotesToArchive', () => {
  it('archives Inbox notes untouched for more than 30 days (auto-archive rule 3)', () => {
    expect(
      select([note({ id: 'old' }), note({ id: 'fresh', lastTouchedAt: daysAgo(29) })]),
    ).toEqual(['old']);
  });

  it('only touches the Inbox (rule 3)', () => {
    expect(select([note({ isInInbox: false })])).toEqual([]);
  });

  it('skips notes already archived or in Trash', () => {
    expect(select([note({ archivedAt: daysAgo(1) }), note({ deletedAt: daysAgo(1) })])).toEqual([]);
  });

  it('never archives a note with an upcoming event (rule 6)', () => {
    expect(select([note({ hasUpcomingEvent: true })])).toEqual([]);
  });

  it('follows the configured number of days', () => {
    expect(select([note({ lastTouchedAt: daysAgo(8) })], 7)).toEqual(['n']);
  });
});
