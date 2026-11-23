// Scheduling rule 28: when a date typed in a note becomes its event, the words of the date
// leave the note's text, so "viajar amanhã 10h" is saved as "Viajar" with its date apart.

/** Words that only joined the date to the rest ("on", "at", "às", "dia"...). */
const DANGLING = /\s+(?:às|as|a|à|ao|no|na|em|de|do|da|dia|on|at|by|the)$/i;

/**
 * The text without the date's words. Spaces and a word left dangling before the date are
 * tidied, and the first letter is capitalized. When the words are not found, or removing them
 * would leave nothing, the text is returned unchanged.
 */
export function removeDateMention(text: string, mention: string): string {
  const index = text.toLowerCase().indexOf(mention.toLowerCase());
  if (index < 0 || mention.trim() === '') return text;
  const before = text
    .slice(0, index)
    .replace(/[ \t]+$/, '')
    .replace(DANGLING, '');
  const after = text.slice(index + mention.length).replace(/^[ \t,.;:]+/, '');
  const joined = [before, after]
    .filter((part) => part !== '')
    .join(before && after && !after.startsWith('\n') ? ' ' : '');
  const result = joined.trim();
  if (result === '') return text;
  return result.charAt(0).toUpperCase() + result.slice(1);
}
