/**
 * Lowercase without accents, so "Aniversário", "aniversario" and "ANIVERSARIO" compare equal.
 * Used wherever names or text are matched: search, shortcuts, mentions, tag names.
 */
export function normalizeForMatching(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Words of a text after normalization. Letters and digits in any script count as word parts. */
export function tokenize(text: string): string[] {
  return normalizeForMatching(text).match(/[\p{L}\p{N}]+/gu) ?? [];
}
