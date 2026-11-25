import type { Priority } from '@recto/contracts';

// How the inbox orders notes (notes and collections rule 44).

export const noteOrders = ['recent', 'upcoming', 'priority'] as const;
export type NoteOrder = (typeof noteOrders)[number];

export interface SortableNote {
  lastTouchedAt: Date;
  /** The note's first live event, if any. */
  startsAt: Date | null;
  priority: Priority;
}

const rank: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

const byRecent = (a: SortableNote, b: SortableNote) =>
  b.lastTouchedAt.getTime() - a.lastTouchedAt.getTime();

/** Dated notes first, soonest first; undated ones after, newest touched first. */
const byUpcoming = (a: SortableNote, b: SortableNote) =>
  (a.startsAt?.getTime() ?? Infinity) - (b.startsAt?.getTime() ?? Infinity) || byRecent(a, b);

/** Important first, then as `upcoming` within the same level. */
const byPriority = (a: SortableNote, b: SortableNote) =>
  rank[a.priority] - rank[b.priority] || byUpcoming(a, b);

const comparators: Record<NoteOrder, (a: SortableNote, b: SortableNote) => number> = {
  recent: byRecent,
  upcoming: byUpcoming,
  priority: byPriority,
};

export function compareNotes(order: NoteOrder): (a: SortableNote, b: SortableNote) => number {
  return comparators[order];
}
