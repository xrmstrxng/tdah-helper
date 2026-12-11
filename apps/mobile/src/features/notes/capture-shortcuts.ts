import {
  findMentionedPeople,
  resolveShortcuts,
  type NamedItem,
  type ResolvedShortcuts,
} from '@recto/core';

// Notes and collections rules 19 to 21: shortcuts that name something known are applied when
// the note is saved; everything else becomes a one-tap suggestion, never a silent change.

export type CaptureSuggestion =
  | { kind: 'link-person'; personId: string; name: string }
  | { kind: 'create-collection'; name: string }
  | { kind: 'create-person'; name: string }
  | { kind: 'create-note'; title: string };

export interface ShortcutTargets {
  collections: readonly NamedItem[];
  people: readonly NamedItem[];
  notes: readonly NamedItem[];
}

export interface CapturePlan {
  /** Applied on save: collections and people (both are memberships) and note links. */
  collectionIds: string[];
  linkedNoteIds: string[];
  suggestions: CaptureSuggestion[];
}

function toSuggestions(
  resolved: ResolvedShortcuts,
  mentionedPeople: readonly NamedItem[],
): CaptureSuggestion[] {
  return [
    ...mentionedPeople.map((person): CaptureSuggestion => ({
      kind: 'link-person',
      personId: person.id,
      name: person.name,
    })),
    ...resolved.unknownCollections.map((name): CaptureSuggestion => ({
      kind: 'create-collection',
      name,
    })),
    ...resolved.unknownPeople.map((name): CaptureSuggestion => ({ kind: 'create-person', name })),
    ...resolved.unknownNoteTitles.map((title): CaptureSuggestion => ({
      kind: 'create-note',
      title,
    })),
  ];
}

/**
 * Decides what the shortcuts and name mentions in `text` do. Pure: nothing is written.
 * `linkedIds` are collections the note already goes into (About, a picked "@" person): their
 * people are never offered again (rule 46).
 */
export function planCaptureShortcuts(
  text: string,
  targets: ShortcutTargets,
  linkedIds: readonly string[] = [],
): CapturePlan {
  const resolved = resolveShortcuts(text, targets);
  const mentionedIds = findMentionedPeople(text, targets.people, [
    ...resolved.personIds,
    ...linkedIds,
  ]);
  const mentioned = targets.people.filter((person) => mentionedIds.includes(person.id));
  return {
    collectionIds: [...resolved.collectionIds, ...resolved.personIds],
    linkedNoteIds: resolved.linkedNoteIds,
    suggestions: toSuggestions(resolved, mentioned),
  };
}
