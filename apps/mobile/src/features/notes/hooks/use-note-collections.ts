import { usePowerSync, useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { getCollectionName } from '../../../shared/collections/collection-name';
import { COLLECTION_OPTIONS_SQL, NOTE_COLLECTIONS_SQL, type CollectionOptionRow } from '../queries';
import { addNoteToCollection, removeNoteFromCollection } from '../repository';

export interface CollectionChoice {
  id: string;
  name: string;
  isMember: boolean;
}

/** The note's collections (it can be in many at once, rule 3) and every one it can join. */
export function useNoteCollections(noteId: string) {
  const { t } = useTranslation();
  const db = usePowerSync();
  const members = useQuery<CollectionOptionRow>(NOTE_COLLECTIONS_SQL, [noteId]);
  const options = useQuery<CollectionOptionRow>(COLLECTION_OPTIONS_SQL);
  const memberIds = new Set(members.data.map((collection) => collection.id));
  return {
    members: members.data.map((row) => ({ id: row.id, name: getCollectionName(row, t) })),
    choices: options.data.map((row): CollectionChoice => ({
      id: row.id,
      name: getCollectionName(row, t),
      isMember: memberIds.has(row.id),
    })),
    toggle: (choice: CollectionChoice) =>
      choice.isMember
        ? removeNoteFromCollection(db, noteId, choice.id, new Date())
        : addNoteToCollection(db, noteId, choice.id, new Date()),
  };
}
