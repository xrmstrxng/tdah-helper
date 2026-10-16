import { searchDocuments } from '@echodump/core';
import { useQuery } from '@powersync/react';
import { useState } from 'react';
import { LIVE_NOTES_SQL, type SearchableNoteRow } from '../queries';
import { toSearchDocument } from '../search-documents';

/** Enough to scan; a longer list means the query should be more precise. */
const MAX_RESULTS = 50;

/**
 * Offline search over every live note, archived ones included (auto-archive rule 4): typo
 * tolerant and ignoring accents and case, in memory on the device (ADR 0028).
 */
export function useSearch() {
  const notes = useQuery<SearchableNoteRow>(LIVE_NOTES_SQL);
  const [query, setQuery] = useState('');
  const byId = new Map(notes.data.map((note) => [note.id, note]));
  const results = searchDocuments(query, notes.data.map(toSearchDocument))
    .slice(0, MAX_RESULTS)
    .flatMap((result) => byId.get(result.id) ?? []);
  return { query, setQuery, results, hasQuery: query.trim() !== '' };
}
