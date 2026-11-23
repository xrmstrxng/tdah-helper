import { SearchField } from '../../src/features/notes/components/search-field';
import { SearchResults } from '../../src/features/notes/components/search-results';
import { useSearch } from '../../src/features/notes/hooks/use-search';
import { TodayScreen } from '../../src/features/scheduling/components/today-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/** Recaps, with the note search on top: typing shows the matching notes instead. */
export default function RecapsTab() {
  const search = useSearch();
  return (
    <TabScreen>
      <TodayScreen
        search={<SearchField query={search.query} onChangeQuery={search.setQuery} />}
        results={search.hasQuery ? <SearchResults results={search.results} /> : undefined}
      />
    </TabScreen>
  );
}
