// Auto lists in notes (notes and collections rule 42). Pure text in, text out: the app only
// knows the text before and after each change, not where the caret is.

export const BULLET = '• ';

export type ListKind = 'bullet' | 'numbered';

const BULLET_LINE = /^• (.*)$/;
const NUMBERED_LINE = /^(\d+)\. (.*)$/;

function findLineStart(text: string, index: number): number {
  return text.lastIndexOf('\n', index - 1) + 1;
}

/** Where `next` differs from `previous` by exactly one inserted character, if it does. */
function findInsertion(previous: string, next: string): number | undefined {
  if (next.length !== previous.length + 1) return undefined;
  let index = 0;
  while (index < previous.length && previous[index] === next[index]) index += 1;
  return next.slice(index + 1) === previous.slice(index) ? index : undefined;
}

/** Turns "- " or "* " just typed at the start of a line into "• ". */
export function convertListMarker(previous: string, next: string): string {
  const index = findInsertion(previous, next);
  if (index === undefined || next[index] !== ' ') return next;
  const start = findLineStart(next, index);
  const typed = next.slice(start, index + 1);
  if (typed !== '- ' && typed !== '* ') return next;
  return next.slice(0, start) + BULLET + next.slice(index + 1);
}

/**
 * After Enter on a list line: continues the list with "• " or the next number. Enter on an
 * item with no text ends the list instead, leaving an empty line.
 */
export function continueList(previous: string, next: string): string {
  let newline = findInsertion(previous, next);
  if (newline === undefined || next[newline] !== '\n') return next;
  // Next to another line break the diff cannot tell which one is new: Enter at the end of
  // the line before is the likely one.
  while (newline > 0 && next[newline - 1] === '\n') newline -= 1;
  const start = findLineStart(next, newline);
  const line = next.slice(start, newline);
  const bullet = BULLET_LINE.exec(line);
  const numbered = NUMBERED_LINE.exec(line);
  if (!bullet && !numbered) return next;
  const rest = (bullet?.[1] ?? numbered?.[2] ?? '').trim();
  if (rest === '') return next.slice(0, start) + next.slice(newline + 1);
  const marker = bullet ? BULLET : `${Number(numbered?.[1]) + 1}. `;
  return next.slice(0, newline + 1) + marker + next.slice(newline + 1);
}

/** Both list behaviors for one text change; any other edit passes through unchanged. */
export function applyListTyping(previous: string, next: string): string {
  return continueList(previous, convertListMarker(previous, next));
}

/** The list buttons: a new marker on its own line at the end of the text. */
export function appendListMarker(text: string, kind: ListKind): string {
  const marker = kind === 'bullet' ? BULLET : '1. ';
  if (text === '' || text.endsWith('\n')) return text + marker;
  return `${text}\n${marker}`;
}

/** A line of a note as a list item, for showing the marker in its own column. */
export function parseListLine(line: string): { marker: string; text: string } | undefined {
  const bullet = BULLET_LINE.exec(line);
  if (bullet) return { marker: '•', text: bullet[1] ?? '' };
  const numbered = NUMBERED_LINE.exec(line);
  if (numbered) return { marker: `${numbered[1]}.`, text: numbered[2] ?? '' };
  return undefined;
}
