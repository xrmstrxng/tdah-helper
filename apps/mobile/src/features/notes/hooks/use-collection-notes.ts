import {
  artworkStatuses,
  artworkTypes,
  ideaStatuses,
  type ArtworkFields,
  type IdeaFields,
  type ShoppingItemFields,
} from '@echodump/contracts';
import { usePowerSync, useQuery } from '@powersync/react';
import { getNextValue, getNoteFieldsView, type NoteFieldsView } from '../note-fields';
import { COLLECTION_NOTES_SQL, type CollectionNoteRow } from '../queries';
import { updateNoteFields } from '../repository';

export interface CollectionNote {
  note: CollectionNoteRow;
  view: NoteFieldsView;
}

const isChecked = ({ view }: CollectionNote) =>
  view.kind === 'shopping_item' && view.fields.checked;

/** A collection's notes with their kind controls. Checked items sink to the bottom. */
export function useCollectionNotes(collectionId: string) {
  const db = usePowerSync();
  const rows = useQuery<CollectionNoteRow>(COLLECTION_NOTES_SQL, [collectionId]);
  const notes = rows.data.map((note) => ({
    note,
    view: getNoteFieldsView(note.kind, note.fields),
  }));
  const update = (id: string, change: Record<string, unknown>) =>
    updateNoteFields(db, id, change, new Date());

  return {
    isLoading: rows.isLoading,
    notes: [...notes.filter((item) => !isChecked(item)), ...notes.filter(isChecked)],
    toggleChecked: (noteId: string, fields: ShoppingItemFields) =>
      update(noteId, { checked: !fields.checked }),
    advanceIdeaStatus: (noteId: string, fields: IdeaFields) =>
      update(noteId, { status: getNextValue(ideaStatuses, fields.status) }),
    advanceArtworkType: (noteId: string, fields: ArtworkFields) =>
      // An artwork without a type starts at the first one.
      update(noteId, {
        type: fields.type ? getNextValue(artworkTypes, fields.type) : artworkTypes[0],
      }),
    advanceArtworkStatus: (noteId: string, fields: ArtworkFields) =>
      update(noteId, { status: getNextValue(artworkStatuses, fields.status) }),
  };
}
