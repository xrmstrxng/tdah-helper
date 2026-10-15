import { normalizeForMatching } from '../shared/text.js';

// Notes and collections rules 20 to 22: `#collection`, `@person` and `[[note title]]` are
// optional shortcuts typed in a note. They are applied on save; the text stays as typed.

export interface ParsedShortcuts {
  collections: string[];
  people: string[];
  noteTitles: string[];
}

const TAG_PATTERN = /(?:^|\s)([#@])([\p{L}\p{N}_-]+)/gu;
const LINK_PATTERN = /\[\[([^\]\n]+?)\]\]/g;

/** Names compare without case, accents, spaces, hyphens or underscores. */
export function toShortcutKey(name: string): string {
  return normalizeForMatching(name).replace(/[\s_-]+/g, '');
}

function addUnique(list: string[], value: string): void {
  if (!list.some((existing) => toShortcutKey(existing) === toShortcutKey(value))) list.push(value);
}

export function parseShortcuts(text: string): ParsedShortcuts {
  const parsed: ParsedShortcuts = { collections: [], people: [], noteTitles: [] };
  for (const [, sign, name = ''] of text.matchAll(TAG_PATTERN)) {
    addUnique(sign === '#' ? parsed.collections : parsed.people, name);
  }
  for (const [, title = ''] of text.matchAll(LINK_PATTERN)) {
    const trimmed = title.trim();
    if (trimmed !== '') addUnique(parsed.noteTitles, trimmed);
  }
  return parsed;
}

export interface NamedItem {
  id: string;
  name: string;
}

/**
 * Finds the item a shortcut names: the full name first, then a first name if exactly one item
 * has it (`@Ana` matches "Ana Souza" unless there are two Anas).
 */
export function findByShortcut(
  shortcut: string,
  items: readonly NamedItem[],
): NamedItem | undefined {
  const key = toShortcutKey(shortcut);
  const exact = items.find((item) => toShortcutKey(item.name) === key);
  if (exact) return exact;
  const byFirstName = items.filter(
    (item) => toShortcutKey(item.name.split(/\s+/)[0] ?? '') === key,
  );
  return byFirstName.length === 1 ? byFirstName[0] : undefined;
}

export interface ResolvedShortcuts {
  collectionIds: string[];
  personIds: string[];
  linkedNoteIds: string[];
  /** Typed but unknown: offered as one-tap "create" suggestions, never created silently (rule 21). */
  unknownCollections: string[];
  unknownPeople: string[];
  unknownNoteTitles: string[];
}

interface KnownItems {
  collections: readonly NamedItem[];
  people: readonly NamedItem[];
  notes: readonly NamedItem[];
}

function resolveList(names: string[], items: readonly NamedItem[]) {
  const ids: string[] = [];
  const unknown: string[] = [];
  for (const name of names) {
    const found = findByShortcut(name, items);
    if (!found) unknown.push(name);
    else if (!ids.includes(found.id)) ids.push(found.id);
  }
  return { ids, unknown };
}

export function resolveShortcuts(text: string, known: KnownItems): ResolvedShortcuts {
  const parsed = parseShortcuts(text);
  const collections = resolveList(parsed.collections, known.collections);
  const people = resolveList(parsed.people, known.people);
  const notes = resolveList(parsed.noteTitles, known.notes);
  return {
    collectionIds: collections.ids,
    personIds: people.ids,
    linkedNoteIds: notes.ids,
    unknownCollections: collections.unknown,
    unknownPeople: people.unknown,
    unknownNoteTitles: notes.unknown,
  };
}
