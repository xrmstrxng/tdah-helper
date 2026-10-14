import { usePowerSync, useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { INBOX_NAME_SQL, INBOX_NOTES_SQL, type NoteListRow } from '../queries';
import { moveNoteToTrash } from '../repository';

export function useInbox() {
  const { t } = useTranslation();
  const db = usePowerSync();
  const notes = useQuery<NoteListRow>(INBOX_NOTES_SQL);
  const inbox = useQuery<{ name: string | null }>(INBOX_NAME_SQL);
  return {
    // System collections show their translation until the user renames them.
    title: inbox.data[0]?.name ?? t('collections.inbox'),
    notes: notes.data,
    isLoading: notes.isLoading,
    moveToTrash: (id: string) => moveNoteToTrash(db, id, new Date()),
  };
}
