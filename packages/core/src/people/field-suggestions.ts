import type { FieldType } from '@echodump/contracts';
import { normalizeForMatching } from '../shared/text.js';

export interface FieldSuggestion {
  key: string;
  /** App defaults are translated by key; the user's own suggestions carry a label. */
  labelKey: string | null;
  label: string | null;
  type: FieldType;
  sortOrder: number;
  active: boolean;
  createsEvent: boolean;
  /** Null for an app default. */
  userId: string | null;
}

/**
 * People and tags rule 12: the user's own row for a key replaces the app default with the
 * same key (to edit or switch it off). Ordered for asking.
 */
export function resolveFieldSuggestions(rows: readonly FieldSuggestion[]): FieldSuggestion[] {
  const byKey = new Map<string, FieldSuggestion>();
  for (const row of rows) {
    const current = byKey.get(row.key);
    if (current === undefined || (current.userId === null && row.userId !== null)) {
      byKey.set(row.key, row);
    }
  }
  return [...byKey.values()].sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Rule 5: empty text, an empty list or a missing value count as not filled. */
export function isFieldFilled(value: unknown): boolean {
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.length > 0;
  return typeof value === 'number';
}

/**
 * The invite card's next question (rule 9): the first active suggestion that is still empty
 * and was not skipped in this card session. Undefined when there is nothing left to ask.
 */
export function findNextSuggestion(
  suggestions: readonly FieldSuggestion[],
  fields: Readonly<Record<string, unknown>>,
  skippedKeys: ReadonlySet<string>,
): FieldSuggestion | undefined {
  return suggestions.find(
    (suggestion) =>
      suggestion.active &&
      !skippedKeys.has(suggestion.key) &&
      !isFieldFilled(fields[suggestion.key]),
  );
}

/** Field keys follow the contracts pattern: lowercase letters, digits and underscores. */
const MAX_KEY_LENGTH = 40;

/** A stable key for a custom field from its label, unique among `takenKeys`. */
export function toFieldKey(label: string, takenKeys: ReadonlySet<string>): string {
  const base =
    normalizeForMatching(label)
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, MAX_KEY_LENGTH - 3) || 'field';
  let key = base;
  for (let suffix = 2; takenKeys.has(key); suffix++) key = `${base}_${String(suffix)}`;
  return key;
}
