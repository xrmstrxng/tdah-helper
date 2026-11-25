import {
  hasAnyFilter,
  matchesFilters,
  searchDocuments,
  type DayFilter,
  type FilterableNote,
  type NoteFilters,
  type StatusFilter,
} from '@recto/core';
import { useQuery } from '@powersync/react';
import { useState } from 'react';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import {
  FILTERABLE_NOTES_SQL,
  FILTER_PROFILES_SQL,
  FILTER_TAGS_SQL,
  type FilterProfileRow,
  type FilterTagRow,
  type FilterableNoteRow,
} from '../queries';
import { toSearchDocument } from '../search-documents';

/** Enough to scan; a longer list means the query should be more precise. */
const MAX_RESULTS = 50;

export interface SearchFilterState {
  personId?: string | undefined;
  placeId?: string | undefined;
  tagId?: string | undefined;
  day?: DayFilter | undefined;
  status?: StatusFilter | undefined;
}

const splitIds = (ids: string | null) => (ids ? ids.split(',') : []);

function toFilterable(row: FilterableNoteRow): FilterableNote {
  return {
    id: row.id,
    collectionIds: splitIds(row.collection_ids),
    tagIds: splitIds(row.tag_ids),
    startsAt: row.starts_at ? new Date(row.starts_at) : null,
    doneAt: row.done_at ? new Date(row.done_at) : null,
  };
}

/**
 * The search on Recaps (notes and collections rules 41 and 43): typed words, narrowed by a
 * person, a place, a tag, days and status. Filters alone list the matching notes, newest
 * touched first; words rank them.
 */
export function useFilteredSearch() {
  const timeZone = useUserTimeZone();
  const notes = useQuery<FilterableNoteRow>(FILTERABLE_NOTES_SQL);
  const profiles = useQuery<FilterProfileRow>(FILTER_PROFILES_SQL);
  const tags = useQuery<FilterTagRow>(FILTER_TAGS_SQL);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilterState>({});
  const noteFilters: NoteFilters = {
    collectionIds: [filters.personId, filters.placeId].filter((id) => id !== undefined),
    tagId: filters.tagId,
    day: filters.day,
    status: filters.status,
  };
  const hasText = query.trim() !== '';
  const now = new Date();
  const matching = notes.data.filter((row) =>
    matchesFilters(toFilterable(row), noteFilters, { now, timeZone }),
  );
  const byId = new Map(matching.map((row) => [row.id, row]));
  const results = hasText
    ? searchDocuments(query, matching.map(toSearchDocument))
        .slice(0, MAX_RESULTS)
        .flatMap((result) => byId.get(result.id) ?? [])
    : matching.slice(0, MAX_RESULTS);
  return {
    query,
    setQuery,
    filters,
    setFilter: (patch: SearchFilterState) => {
      setFilters({ ...filters, ...patch });
    },
    results,
    /** Words or a filter: the results take the place of the recaps. */
    isActive: hasText || hasAnyFilter(noteFilters),
    people: profiles.data.filter((profile) => profile.model === 'person'),
    places: profiles.data.filter((profile) => profile.model === 'place'),
    tags: tags.data,
  };
}
