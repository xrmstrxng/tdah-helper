import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { HardDayLink } from '../../src/features/comfort/components/hard-day-link';
import { MoodPicker } from '../../src/features/mood/components/mood-picker';
import { RecentNotes } from '../../src/features/notes/components/recent-notes';
import { SearchField } from '../../src/features/notes/components/search-field';
import { SearchResults } from '../../src/features/notes/components/search-results';
import { useSearch } from '../../src/features/notes/hooks/use-search';
import { RememberThis } from '../../src/features/resurfacing/components/remember-this';
import { DueFlagForNote } from '../../src/features/scheduling/components/due-flag';
import { EchoesTodayLink } from '../../src/features/scheduling/components/echoes-today-link';
import { HomeSummary } from '../../src/features/scheduling/components/home-summary';
import { DueProvider } from '../../src/features/scheduling/due-context';
import { StreamScreen } from '../../src/features/stream/components/stream-screen';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/** Recaps is the stream with search on top (ADR 0038): typing shows the matching notes instead. */
export default function RecapsTab() {
  const { t } = useTranslation();
  const search = useSearch();
  return (
    <TabScreen>
      <StreamScreen
        heading={
          <Text variant="display" accessibilityRole="header">
            {t('today.title')}
          </Text>
        }
        search={<SearchField query={search.query} onChangeQuery={search.setQuery} />}
        results={search.hasQuery ? <SearchResults results={search.results} /> : undefined}
        mood={
          <>
            <MoodPicker />
            <HardDayLink />
          </>
        }
        highlight={<RememberThis />}
        summary={<HomeSummary />}
        echoes={<EchoesTodayLink />}
        recent={
          // Scheduling rule 29: a due note carries a flag that opens Done, Postpone, Change date.
          <DueProvider>
            <RecentNotes renderTrailing={(noteId) => <DueFlagForNote noteId={noteId} />} />
          </DueProvider>
        }
      />
    </TabScreen>
  );
}
