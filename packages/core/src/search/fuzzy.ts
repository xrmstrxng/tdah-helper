import { tokenize } from '../shared/text.js';

// Offline search (MVP scope, Organization): typo tolerant, accent and case insensitive, over
// title, content and fields. Runs in memory on the device; see ADR 0028.

export interface SearchDocument {
  id: string;
  /** Title, content and field values joined; everything searchable about the note. */
  text: string;
}

export interface SearchResult {
  id: string;
  score: number;
}

/** Short words must match exactly; longer ones may have one or two typos. */
export function getAllowedTypos(word: string): number {
  if (word.length <= 3) return 0;
  return word.length <= 7 ? 1 : 2;
}

/**
 * Edit distance counting a swap of neighbours as one edit (optimal string alignment).
 * Stops early once every path is over `limit`.
 */
export function calculateEditDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let previousPrevious: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    let rowMinimum = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(
        (previous[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, (previousPrevious[j - 2] ?? 0) + 1);
      }
      current.push(value);
      rowMinimum = Math.min(rowMinimum, value);
    }
    if (rowMinimum > limit) return limit + 1;
    previousPrevious = previous;
    previous = current;
  }
  return previous[b.length] ?? limit + 1;
}

/** How well one typed word matches one word of the note; 0 means no match. */
function scoreWord(query: string, word: string): number {
  if (word === query) return 4;
  if (word.startsWith(query)) return 3;
  const allowed = getAllowedTypos(query);
  if (allowed === 0) return 0;
  // Compare with the whole word and with its start, so a typo while still typing matches too.
  const distance = Math.min(
    calculateEditDistance(query, word, allowed),
    calculateEditDistance(query, word.slice(0, query.length), allowed),
  );
  return distance <= allowed ? 1 : 0;
}

/** Notes where every typed word matches some word, best matches first. */
export function searchDocuments(
  query: string,
  documents: readonly SearchDocument[],
): SearchResult[] {
  const queryWords = tokenize(query);
  if (queryWords.length === 0) return [];
  const results: SearchResult[] = [];
  for (const document of documents) {
    const words = tokenize(document.text);
    let score = 0;
    for (const queryWord of queryWords) {
      const best = Math.max(0, ...words.map((word) => scoreWord(queryWord, word)));
      if (best === 0) {
        score = 0;
        break;
      }
      score += best;
    }
    if (score > 0) results.push({ id: document.id, score });
  }
  return results.sort((a, b) => b.score - a.score);
}
