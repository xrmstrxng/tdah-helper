import type { Priority } from '@recto/contracts';

/** Priority rule 8: at most this many items in the attention level. */
export const ATTENTION_LIMIT = 3;

export interface HighlightCandidate {
  id: string;
  /** Effective priority (see `calculateEffectivePriority`). */
  priority: Priority;
  isOverdue: boolean;
  dueAt: Date | undefined;
  /** Manual order; lower first. */
  sortOrder: number;
}

export interface HighlightBudget<T extends HighlightCandidate> {
  /** The one strong item, or none. */
  now: T | undefined;
  /** Up to three more highlighted items. */
  attention: T[];
  /** How many more would be highlighted: shown as "+N more", never as more cards. */
  moreCount: number;
  /** Everything else, in ranked order, shown plainly. */
  calm: T[];
}

const rank: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

/** Rule 9: overdue first, then effective priority, then how soon it is due, then manual order. */
export function compareForHighlight(a: HighlightCandidate, b: HighlightCandidate): number {
  return (
    Number(b.isOverdue) - Number(a.isOverdue) ||
    rank[a.priority] - rank[b.priority] ||
    (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity) ||
    a.sortOrder - b.sortOrder
  );
}

/** Rule 12: only Important (effective) or overdue items are highlighted at all. */
const isHighlightable = (item: HighlightCandidate) => item.isOverdue || item.priority === 'high';

/**
 * Priority rules 8, 9 and 12: one `now` item, at most three `attention` items, the overflow as
 * a count, and everything else calm. Unimportant items are never highlighted to fill space.
 */
export function buildHighlightBudget<T extends HighlightCandidate>(
  items: readonly T[],
): HighlightBudget<T> {
  const ranked = [...items].sort(compareForHighlight);
  const highlighted = ranked.filter(isHighlightable);
  const [now, ...rest] = highlighted;
  const attention = rest.slice(0, ATTENTION_LIMIT);
  const overflow = rest.slice(ATTENTION_LIMIT);
  const shown = new Set<T>([...(now ? [now] : []), ...attention]);
  return {
    now,
    attention,
    moreCount: overflow.length,
    calm: ranked.filter((item) => !shown.has(item)),
  };
}
