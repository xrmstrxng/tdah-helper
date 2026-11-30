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
  FILTER_COLLECTIONS_SQL,
  FILTER_TAGS_SQL,
  type FilterCollectionRow,
  type FilterTagRow,
  type FilterableNoteRow,
} from '../queries';
import { toSearchDocument } from '../search-documents';

/** Enough to scan; a longer list means the query should be more precise. */
const MAX_RESULTS = 100;

/** What the filter sheet edits: lists are "or" within "where" and within tags; the rest "and". */
export interface SearchFilterState {
  collectionIds: readonly string[];
  /** "All people", "all places". */
  profileModels: readonly string[];
  tagIds: readonly string[];
  /** Any of the picked days; any of the picked statuses. */
  days: readonly DayFilter[];
  statuses: readonly StatusFilter[];
  /** Star counts picked, any of them. */
  ratings: readonly number[];
}

export const EMPTY_FILTERS: SearchFilterState = {
  collectionIds: [],
  profileModels: [],
  tagIds: [],
  days: [],
  statuses: [],
  ratings: [],
};

const PROFILE_MODELS = ['person', 'pet', 'place'];

const splitIds = (ids: string | null) => (ids ? ids.split(',') : []);

const toggled = <T>(list: readonly T[], value: T) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

function toFilterable(row: FilterableNoteRow): FilterableNote & SortableNote {
  return {
    id: row.id,
    collectionIds: [...splitIds(row.collection_ids), ...splitIds(row.parent_ids)],
    collectionModels: [...splitIds(row.collection_models), ...splitIds(row.parent_models)],
    tagIds: splitIds(row.tag_ids),
    startsAt: row.starts_at ? new Date(row.starts_at) : null,
    allDay: row.all_day === 1,
    doneAt: row.done_at ? new Date(row.done_at) : null,
    lastTouchedAt: new Date(row.last_touched_at),
    priority: prioritySchema.catch('normal').parse(row.priority),
    rating: row.rating,
  };
}

/**
 * The inbox on Recaps (notes and collections rules 41, 43 and 44): every live note, narrowed
 * by typed words and by the filters, in the picked order. Typed words rank the notes while
 * the order is "recent"; any other order wins over relevance.
 */
export function useFilteredSearch() {
  const timeZone = useUserTimeZone();
  const notes = useQuery<FilterableNoteRow>(FILTERABLE_NOTES_SQL);
  const collections = useQuery<FilterCollectionRow>(FILTER_COLLECTIONS_SQL);
  const tags = useQuery<FilterTagRow>(FILTER_TAGS_SQL);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilterState>(EMPTY_FILTERS);
  const [order, setOrder] = useState<NoteOrder>('recent');
  const noteFilters: NoteFilters = filters;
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
  const byModel = (model: string) =>
    collections.data.filter((collection) => collection.model === model);
  return {
    query,
    setQuery,
    filters,
    toggleCollection: (id: string) => {
      setFilters({ ...filters, collectionIds: toggled(filters.collectionIds, id) });
    },
    toggleProfileModel: (model: string) => {
      setFilters({ ...filters, profileModels: toggled(filters.profileModels, model) });
    },
    toggleTag: (id: string) => {
      setFilters({ ...filters, tagIds: toggled(filters.tagIds, id) });
    },
    toggleDay: (day: DayFilter) => {
      setFilters({ ...filters, days: toggled(filters.days, day) });
    },
    toggleStatus: (status: StatusFilter) => {
      setFilters({ ...filters, statuses: toggled(filters.statuses, status) });
    },
    toggleRating: (stars: number) => {
      setFilters({ ...filters, ratings: toggled(filters.ratings, stars) });
    },
    clearFilters: () => {
      setFilters(EMPTY_FILTERS);
    },
    /** How many picks are on, for the Filters button. */
    filterCount:
      filters.collectionIds.length +
      filters.profileModels.length +
      filters.tagIds.length +
      filters.days.length +
      filters.statuses.length +
      filters.ratings.length,
    order,
    setOrder,
    isLoading: notes.isLoading,
    results: ordered.slice(0, MAX_RESULTS).map((entry) => entry.row),
    /** Words or a filter are narrowing the list. */
    isActive: hasText || hasAnyFilter(noteFilters),
    people: byModel('person'),
    places: byModel('place'),
    /** The user's own collections, people's and places' pages aside. */
    collections: collections.data.filter(
      (collection) => !PROFILE_MODELS.includes(collection.model),
    ),
    tags: tags.data,
  };
}

export type FilteredSearch = ReturnType<typeof useFilteredSearch>;
