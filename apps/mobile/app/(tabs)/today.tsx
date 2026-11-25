import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { InboxList } from '../../src/features/notes/components/inbox-list';
import { InboxScreen } from '../../src/features/notes/components/inbox-screen';
import { SearchField } from '../../src/features/notes/components/search-field';
import { SearchFilters } from '../../src/features/notes/components/search-filters';
import { SortChips } from '../../src/features/notes/components/sort-chips';
import { useFilteredSearch } from '../../src/features/notes/hooks/use-filtered-search';
import { DueFlagForNote } from '../../src/features/scheduling/components/due-flag';
import { DueProvider } from '../../src/features/scheduling/due-context';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/**
 * Recaps (ADR 0040): the inbox of every note. Search, filters and the order on top; a due
 * note carries its flag (scheduling rule 29).
 */
export default function RecapsTab() {
  const { t } = useTranslation();
  const search = useFilteredSearch();
  return (
    <TabScreen>
      <InboxScreen
        heading={
          <Text variant="display" accessibilityRole="header">
            {t('today.title')}
          </Text>
        }
        controls={
          <>
            <SearchField query={search.query} onChangeQuery={search.setQuery} />
            <SearchFilters
              filters={search.filters}
              people={search.people}
              places={search.places}
              tags={search.tags}
              onChange={search.setFilter}
            />
            <SortChips order={search.order} onChange={search.setOrder} />
          </>
        }
        list={
          <DueProvider>
            <InboxList
              notes={search.results}
              isLoading={search.isLoading}
              isNarrowed={search.isActive}
              renderTrailing={(noteId) => <DueFlagForNote noteId={noteId} />}
            />
          </DueProvider>
        }
      />
    </TabScreen>
  );
}
