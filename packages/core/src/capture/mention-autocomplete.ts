import { normalizeForMatching } from '../shared/text.js';
import type { NamedItem } from './shortcuts.js';

// "@" autocomplete (notes and collections rule 46): while the user types "@le", the people
// whose names start with "le" are offered, alphabetically; picking one completes the name.

export interface MentionQuery {
  /** Index of the "@". */
  start: number;
  /** Index right after the typed letters (the cursor). */
  end: number;
  /** The letters after the "@", possibly empty. */
  text: string;
}

/**
 * The "@word" being typed right before the cursor, when the "@" starts the text or follows a
 * space. Undefined once a space ends the word, or when no "@" is open.
 */
export function findMentionQuery(text: string, cursor: number): MentionQuery | undefined {
  const before = text.slice(0, cursor);
  const match = /(^|\s)@(\S*)$/u.exec(before);
  if (!match) return undefined;
  const typed = match[2] ?? '';
  return { start: cursor - typed.length - 1, end: cursor, text: typed };
}

/** People whose names start with the typed letters, A to Z, at most `limit`. */
export function suggestPeople<T extends NamedItem>(
  query: string,
  people: readonly T[],
  limit = 5,
): T[] {
  const typed = normalizeForMatching(query.trim());
  return people
    .filter((person) => normalizeForMatching(person.name).startsWith(typed))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
    .slice(0, limit);
}

/**
 * The text with "@query" replaced by "Name " (the "@" was only the way to ask; the note is put
 * on the page by the pick itself) and where the cursor lands after it.
 */
export function completeMention(
  text: string,
  query: MentionQuery,
  name: string,
): { text: string; cursor: number } {
  const completed = `${name} `;
  return {
    text: text.slice(0, query.start) + completed + text.slice(query.end),
    cursor: query.start + completed.length,
  };
}
