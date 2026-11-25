import { useState } from 'react';
import { HardDayLink } from '../../src/features/comfort/components/hard-day-link';
import { MoodPicker } from '../../src/features/mood/components/mood-picker';
import { SearchField } from '../../src/features/notes/components/search-field';
import { SearchResults } from '../../src/features/notes/components/search-results';
import { useSearch } from '../../src/features/notes/hooks/use-search';
import { RememberThis } from '../../src/features/resurfacing/components/remember-this';
import { DueToday } from '../../src/features/scheduling/components/due-today';
import { HomeSummary } from '../../src/features/scheduling/components/home-summary';
import { HomeHeader } from '../../src/features/stream/components/home-header';
import { StreamScreen } from '../../src/features/stream/components/stream-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/**
 * Home (ADR 0039): the brand header with search, the mood of the day, "Remember this?", the
 * dump bar and today's recaps. The magnifier opens the search bar; typing shows matches.
 */
export default function HomeTab() {
  const search = useSearch();
  const [isSearching, setIsSearching] = useState(false);
  const toggleSearch = () => {
    if (isSearching) search.setQuery('');
    setIsSearching(!isSearching);
  };
  return (
    <TabScreen>
      <HomeHeader isSearching={isSearching} onToggleSearch={toggleSearch} />
      <StreamScreen
        search={
          isSearching ? (
            <SearchField query={search.query} onChangeQuery={search.setQuery} />
          ) : undefined
        }
        results={search.hasQuery ? <SearchResults results={search.results} /> : undefined}
        mood={
          <>
            <MoodPicker />
            <HardDayLink />
          </>
        }
        highlight={<RememberThis />}
        summary={<HomeSummary />}
        recent={<DueToday />}
      />
    </TabScreen>
  );
}
