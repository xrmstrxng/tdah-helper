import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { InboxList } from '../../src/features/notes/components/inbox-list';
import { InboxScreen } from '../../src/features/notes/components/inbox-screen';
import { SearchControls } from '../../src/features/notes/components/search-controls';
import { SearchField } from '../../src/features/notes/components/search-field';
import { SearchMentions } from '../../src/features/notes/components/search-mentions';
import { useFilteredSearch } from '../../src/features/notes/hooks/use-filtered-search';
import { DueFlagForNote } from '../../src/features/scheduling/components/due-flag';
import { DueSheetForNote } from '../../src/features/scheduling/components/due-sheet-for-note';
import { DueProvider } from '../../src/features/scheduling/due-context';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/**
 * Recaps (ADR 0040): the inbox of every note. Search, the Filters sheet and the order on top;
 * a due note carries its flag (scheduling rule 29); holding a dated row opens its Done,
 * Postpone and Change date (rule 30).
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
            <SearchMentions search={search} />
            <SearchControls search={search} />
          </>
        }
        list={
          <DueProvider>
            <InboxList
              notes={search.results}
              isLoading={search.isLoading}
              isNarrowed={search.isActive}
              renderTrailing={(noteId) => <DueFlagForNote noteId={noteId} />}
              renderHoldSheet={(noteId, onClose) => (
                <DueSheetForNote noteId={noteId} onClose={onClose} />
              )}
            />
          </DueProvider>
        }
      />
    </TabScreen>
  );
}
