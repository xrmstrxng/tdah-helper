/** A small, stable hash (FNV-1a), enough to spread ids evenly. */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value;
}

/**
 * The items in an order that changes every day but stays the same all day (notes and
 * collections rule 23): reopening comfort cards does not reshuffle them under the user.
 */
export function orderForDay<T extends { id: string }>(items: readonly T[], localDate: string): T[] {
  return [...items].sort(
    (a, b) =>
      hash(`${localDate}:${a.id}`) - hash(`${localDate}:${b.id}`) || a.id.localeCompare(b.id),
  );
}
