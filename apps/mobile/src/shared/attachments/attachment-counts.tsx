import { useQuery } from '@powersync/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

const AttachmentCountsContext = createContext<ReadonlyMap<string, number>>(new Map());

const COUNTS_SQL = `SELECT note_id, COUNT(*) AS count FROM attachments
  WHERE deleted_at IS NULL GROUP BY note_id`;

/** How many live images each note has, from one live query for every list (rule 1). */
export function AttachmentCountsProvider({ children }: { children: ReactNode }) {
  const { data } = useQuery<{ note_id: string; count: number }>(COUNTS_SQL);
  const counts = useMemo(() => new Map(data.map((row) => [row.note_id, row.count])), [data]);
  return <AttachmentCountsContext value={counts}>{children}</AttachmentCountsContext>;
}

export function useAttachmentCount(noteId: string): number {
  return useContext(AttachmentCountsContext).get(noteId) ?? 0;
}
