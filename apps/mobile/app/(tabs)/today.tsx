import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { RecentNotes } from '../../src/features/notes/components/recent-notes';
import { SearchField } from '../../src/features/notes/components/search-field';
import { SearchFilters } from '../../src/features/notes/components/search-filters';
import { SearchResults } from '../../src/features/notes/components/search-results';
import { useFilteredSearch } from '../../src/features/notes/hooks/use-filtered-search';
import { DueFlagForNote } from '../../src/features/scheduling/components/due-flag';
import { TodayScreen } from '../../src/features/scheduling/components/today-screen';
import { DueProvider } from '../../src/features/scheduling/due-context';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/**
 * Recaps (ADR 0039): the search with filters under the title, then every recap and the
 * recent notes. Words or a filter show the matching notes instead.
 */
export default function RecapsTab() {
  const { t } = useTranslation();
  const search = useFilteredSearch();
  return (
    <TabScreen>
      <TodayScreen
        heading={
          <Text variant="display" accessibilityRole="header">
            {t('today.title')}
          </Text>
        }
        search={
          <View style={styles.search}>
            <SearchField query={search.query} onChangeQuery={search.setQuery} />
            <SearchFilters
              filters={search.filters}
              people={search.people}
              places={search.places}
              tags={search.tags}
              onChange={search.setFilter}
            />
          </View>
        }
        results={search.isActive ? <SearchResults results={search.results} /> : undefined}
        footer={
          // Scheduling rule 29: a due note carries a flag that opens Done, Postpone, Change date.
          <DueProvider>
            <RecentNotes renderTrailing={(noteId) => <DueFlagForNote noteId={noteId} />} />
          </DueProvider>
        }
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  search: { gap: 10 },
});
