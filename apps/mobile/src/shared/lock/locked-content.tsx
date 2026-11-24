import { useQuery } from '@powersync/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useIsUnlocked } from './unlock-session';

interface LockedContent {
  collectionIds: ReadonlySet<string>;
  noteIds: ReadonlySet<string>;
}

const LockedContentContext = createContext<LockedContent>({
  collectionIds: new Set(),
  noteIds: new Set(),
});

// Lock rule 1: a locked collection covers its sub-collections and every note in them.
const LOCKED_SQL = `WITH RECURSIVE locked_tree(id) AS (
    SELECT id FROM collections WHERE locked = 1 AND deleted_at IS NULL
    UNION
    SELECT c.id FROM collections c JOIN locked_tree lt ON c.parent_id = lt.id
    WHERE c.deleted_at IS NULL
  )
  SELECT id, 'collection' AS kind FROM locked_tree
  UNION
  SELECT nc.note_id AS id, 'note' AS kind FROM note_collections nc
    JOIN locked_tree lt ON lt.id = nc.collection_id
    WHERE nc.deleted_at IS NULL
  UNION
  SELECT id, 'note' AS kind FROM notes WHERE locked = 1 AND deleted_at IS NULL`;

/** Which collections and notes are locked, from one live query for every screen. */
export function LockedContentProvider({ children }: { children: ReactNode }) {
  const { data } = useQuery<{ id: string; kind: string }>(LOCKED_SQL);
  const value = useMemo(
    () => ({
      collectionIds: new Set(data.filter((row) => row.kind === 'collection').map((row) => row.id)),
      noteIds: new Set(data.filter((row) => row.kind === 'note').map((row) => row.id)),
    }),
    [data],
  );
  return <LockedContentContext value={value}>{children}</LockedContentContext>;
}

/** True while this note must stay hidden: it is locked and the session is not unlocked. */
export function useIsNoteHidden(noteId: string | null | undefined): boolean {
  const { noteIds } = useContext(LockedContentContext);
  const unlocked = useIsUnlocked();
  return !unlocked && noteId != null && noteIds.has(noteId);
}

export function useIsCollectionHidden(collectionId: string): boolean {
  const { collectionIds } = useContext(LockedContentContext);
  const unlocked = useIsUnlocked();
  return !unlocked && collectionIds.has(collectionId);
}

/** Whether anything is locked at all (the export asks to unlock first). */
export function useHasLockedContent(): boolean {
  const { collectionIds, noteIds } = useContext(LockedContentContext);
  return collectionIds.size > 0 || noteIds.size > 0;
}
