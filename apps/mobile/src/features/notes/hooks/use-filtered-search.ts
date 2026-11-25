import { prioritySchema } from '@recto/contracts';
import {
  compareNotes,
  hasAnyFilter,
  matchesFilters,
  searchDocuments,
  type DayFilter,
  type FilterableNote,
  type NoteFilters,
  type NoteOrder,
  type SortableNote,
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
const MAX_RESULTS = 100;

export interface SearchFilterState {
  /** "People" or "Places": notes on any page of that kind. */
  about?: 'person' | 'place' | undefined;
  personId?: string | undefined;
  placeId?: string | undefined;
  tagId?: string | undefined;
  day?: DayFilter | undefined;
  status?: StatusFilter | undefined;
}

const splitIds = (ids: string | null) => (ids ? ids.split(',') : []);

function toFilterable(row: FilterableNoteRow): FilterableNote & SortableNote {
  return {
    id: row.id,
    collectionIds: splitIds(row.collection_ids),
    collectionModels: splitIds(row.collection_models),
    tagIds: splitIds(row.tag_ids),
    startsAt: row.starts_at ? new Date(row.starts_at) : null,
    doneAt: row.done_at ? new Date(row.done_at) : null,
    lastTouchedAt: new Date(row.last_touched_at),
    priority: prioritySchema.catch('normal').parse(row.priority),
  };
}

/**
 * The inbox on Recaps (notes and collections rules 41, 43 and 44): every live note, narrowed
 * by typed words and by a person, a place, a tag, days and status, in the picked order. Typed
 * words rank the notes while the order is "recent"; any other order wins over relevance.
 */
export function useFilteredSearch() {
  const timeZone = useUserTimeZone();
  const notes = useQuery<FilterableNoteRow>(FILTERABLE_NOTES_SQL);
  const profiles = useQuery<FilterProfileRow>(FILTER_PROFILES_SQL);
  const tags = useQuery<FilterTagRow>(FILTER_TAGS_SQL);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilterState>({});
  const [order, setOrder] = useState<NoteOrder>('recent');
  const noteFilters: NoteFilters = {
    profileModel: filters.about,
    collectionIds: [filters.personId, filters.placeId].filter((id) => id !== undefined),
    tagId: filters.tagId,
    day: filters.day,
    status: filters.status,
  };
  const hasText = query.trim() !== '';
  const now = new Date();
  const matching = notes.data
    .map((row) => ({ row, note: toFilterable(row) }))
    .filter(({ note }) => matchesFilters(note, noteFilters, { now, timeZone }));
  const byId = new Map(matching.map((entry) => [entry.row.id, entry]));
  const ranked = hasText
    ? searchDocuments(
        query,
        matching.map(({ row }) => toSearchDocument(row)),
      ).flatMap((result) => byId.get(result.id) ?? [])
    : matching;
  const ordered =
    hasText && order === 'recent'
      ? ranked
      : [...ranked].sort((a, b) => compareNotes(order)(a.note, b.note));
  return {
    query,
    setQuery,
    filters,
    setFilter: (patch: SearchFilterState) => {
      setFilters({ ...filters, ...patch });
    },
    order,
    setOrder,
    isLoading: notes.isLoading,
    results: ordered.slice(0, MAX_RESULTS).map((entry) => entry.row),
    /** Words or a filter are narrowing the list. */
    isActive: hasText || hasAnyFilter(noteFilters),
    people: profiles.data.filter((profile) => profile.model === 'person'),
    places: profiles.data.filter((profile) => profile.model === 'place'),
    tags: tags.data,
  };
}
