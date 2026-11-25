export interface RankedOption {
  id: string;
  label: string;
  /** How many live notes sit on the page (or its sections). */
  noteCount: number;
}

/** How many options a filter group shows before "+N" (maintainer, 2026-11-25). */
export const FEATURED_LIMIT = 3;

/**
 * The options a group shows in the sheet: the picked ones, then the ones with most notes, up
 * to the limit, in their original (name) order; the rest count toward "+N". A list that fits
 * is shown whole.
 */
export function pickFeatured<T extends RankedOption>(
  options: readonly T[],
  selectedIds: readonly string[],
  limit = FEATURED_LIMIT,
): { shown: T[]; hiddenCount: number } {
  if (options.length <= limit) return { shown: [...options], hiddenCount: 0 };
  const picked = options.filter((option) => selectedIds.includes(option.id));
  const byNotes = options
    .filter((option) => !selectedIds.includes(option.id))
    .sort((a, b) => b.noteCount - a.noteCount || a.label.localeCompare(b.label));
  const keep = new Set([...picked, ...byNotes.slice(0, Math.max(limit - picked.length, 0))]);
  const shown = options.filter((option) => keep.has(option));
  return { shown, hiddenCount: options.length - shown.length };
}
