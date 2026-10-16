import { REVIEW_BATCH_SIZE } from '@echodump/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useEffect, useState } from 'react';
import { INBOX_CANDIDATES_SQL, NOTE_SQL, type InboxCandidateRow, type NoteRow } from '../queries';
import { archiveNotes } from '../repository';

/**
 * The optional review (auto-archive rule 9): the 5 oldest Inbox notes, one at a time. The
 * batch is fixed when the review opens, so moving a note to a collection does not reshuffle it.
 */
export function useReview() {
  const db = usePowerSync();
  const [batch, setBatch] = useState<string[] | undefined>(undefined);
  const [position, setPosition] = useState(0);
  const currentId = batch?.[position] ?? '';
  const note = useQuery<NoteRow>(NOTE_SQL, [currentId]);

  useEffect(() => {
    void db
      .getAll<InboxCandidateRow>(`${INBOX_CANDIDATES_SQL} LIMIT ${String(REVIEW_BATCH_SIZE)}`)
      .then((rows) => {
        setBatch(rows.map((row) => row.id));
      });
  }, [db]);

  const next = () => {
    setPosition((current) => current + 1);
  };

  return {
    isLoading: batch === undefined,
    isFinished: batch !== undefined && position >= batch.length,
    position,
    total: batch?.length ?? 0,
    noteId: currentId,
    note: note.data[0],
    next,
    archive: async () => {
      await archiveNotes(db, [currentId], new Date());
      next();
    },
  };
}
