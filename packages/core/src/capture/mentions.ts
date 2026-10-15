import { tokenize } from '../shared/text.js';
import type { NamedItem } from './shortcuts.js';

function containsSequence(words: readonly string[], sequence: readonly string[]): boolean {
  if (sequence.length === 0) return false;
  return words.some((_, start) => sequence.every((word, offset) => words[start + offset] === word));
}

/**
 * People named in a note without `@` (notes and collections rule 19): offered as a one-tap
 * "Link to Ana?" after saving, never linked silently. A first name alone counts only when no
 * other person shares it. `alreadyLinked` people are left out.
 */
export function findMentionedPeople(
  text: string,
  people: readonly NamedItem[],
  alreadyLinked: readonly string[] = [],
): string[] {
  const words = tokenize(text);
  const firstNameCounts = new Map<string, number>();
  for (const person of people) {
    const first = tokenize(person.name)[0] ?? '';
    firstNameCounts.set(first, (firstNameCounts.get(first) ?? 0) + 1);
  }
  return people
    .filter((person) => !alreadyLinked.includes(person.id))
    .filter((person) => {
      const nameWords = tokenize(person.name);
      const first = nameWords[0] ?? '';
      const isUniqueFirstName = firstNameCounts.get(first) === 1;
      return (
        containsSequence(words, nameWords) ||
        (isUniqueFirstName && containsSequence(words, [first]))
      );
    })
    .map((person) => person.id);
}
