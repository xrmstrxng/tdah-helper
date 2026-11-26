import { findMentionQuery } from '@recto/core';
import type { FilteredSearch } from '../hooks/use-filtered-search';
import { MentionSuggestions } from './mention-suggestions';

/**
 * "@" in the search box (notes and collections rule 46): the people whose names start with
 * the letters are offered; picking one filters by that person and takes the "@word" out of
 * the query.
 */
export function SearchMentions({ search }: { search: FilteredSearch }) {
  const query = findMentionQuery(search.query, search.query.length);
  if (!query) return null;
  return (
    <MentionSuggestions
      query={query.text}
      people={search.people.map((person) => ({ id: person.id, name: person.label }))}
      onPick={(person) => {
        if (!search.filters.collectionIds.includes(person.id)) search.toggleCollection(person.id);
        search.setQuery(search.query.slice(0, query.start).trimEnd());
      }}
    />
  );
}
