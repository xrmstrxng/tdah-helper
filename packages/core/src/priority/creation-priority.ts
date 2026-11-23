import type { Priority } from '@recto/contracts';

const rank: Record<Priority, number> = { low: 0, normal: 1, high: 2 };

/**
 * Priority rules 3 and 4: a new note takes its collections' default priority, the highest
 * when they differ; without any default it is `normal`.
 */
export function calculateCreationPriority(defaults: readonly (Priority | null)[]): Priority {
  const set = defaults.filter((value): value is Priority => value !== null);
  if (set.length === 0) return 'normal';
  return set.reduce((best, value) => (rank[value] > rank[best] ? value : best));
}
