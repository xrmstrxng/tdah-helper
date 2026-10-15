import { searchDocuments } from '@echodump/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useState } from 'react';
import { getNotePreview } from '../note-preview';
import { LINK_OPTIONS_SQL, NOTE_BACKLINKS_SQL, NOTE_LINKS_SQL, type NoteListRow } from '../queries';
import { linkNotes, unlinkNotes } from '../repository';

/** How many recent notes the link picker shows before the user types anything. */
const RECENT_LINK_OPTIONS = 20;

/** Links from this note, backlinks to it (rule 18) and the notes it could link to. */
export function useNoteLinks(noteId: string) {
  const db = usePowerSync();
  const links = useQuery<NoteListRow>(NOTE_LINKS_SQL, [noteId]);
  const backlinks = useQuery<NoteListRow>(NOTE_BACKLINKS_SQL, [noteId]);
  const options = useQuery<NoteListRow>(LINK_OPTIONS_SQL, [noteId]);
  const [query, setQuery] = useState('');
  return {
    links: links.data,
    backlinks: backlinks.data,
    query,
    setQuery,
    candidates: findLinkCandidates(query, options.data, new Set(links.data.map((n) => n.id))),
    link: (toNoteId: string) => linkNotes(db, noteId, toNoteId, new Date()),
    unlink: (toNoteId: string) => unlinkNotes(db, noteId, toNoteId, new Date()),
  };
}

function findLinkCandidates(
  query: string,
  notes: readonly NoteListRow[],
  linkedIds: ReadonlySet<string>,
): NoteListRow[] {
  const available = notes.filter((note) => !linkedIds.has(note.id));
  if (query.trim() === '') return available.slice(0, RECENT_LINK_OPTIONS);
  const byId = new Map(available.map((note) => [note.id, note]));
  const documents = available.map((note) => {
    const { heading, body } = getNotePreview(note);
    return { id: note.id, text: `${heading} ${body ?? ''}` };
  });
  return searchDocuments(query, documents).flatMap((result) => byId.get(result.id) ?? []);
}
