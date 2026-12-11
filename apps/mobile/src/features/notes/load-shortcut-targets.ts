import { isProfileModel } from '@recto/contracts';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import type { TFunction } from 'i18next';
import { getCollectionName } from '../../shared/collections/collection-name';
import type { ShortcutTargets } from './capture-shortcuts';
import { getNotePreview } from './note-preview';
import {
  SHORTCUT_COLLECTIONS_SQL,
  SHORTCUT_NOTES_SQL,
  type NoteListRow,
  type ShortcutCollectionRow,
} from './queries';

/**
 * Everything a shortcut in a new note can name, by the name the user sees: system
 * collections by their translation, notes by their title or first line.
 */
export async function loadShortcutTargets(
  db: CommonPowerSyncDatabase,
  newNoteId: string,
  t: TFunction,
): Promise<ShortcutTargets> {
  const collections = await db.getAll<ShortcutCollectionRow>(SHORTCUT_COLLECTIONS_SQL);
  const notes = await db.getAll<NoteListRow>(SHORTCUT_NOTES_SQL, [newNoteId]);
  const named = (rows: readonly ShortcutCollectionRow[]) =>
    rows.map((row) => ({ id: row.id, name: getCollectionName(row, t) }));
  return {
    collections: named(collections.filter((row) => !isProfileModel(row.model))),
    people: named(collections.filter((row) => row.model === 'person')),
    notes: notes
      .map((note) => ({ id: note.id, name: getNotePreview(note).heading }))
      .filter((note) => note.name !== ''),
  };
}
