import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { RecentNotes } from '../../src/features/notes/components/recent-notes';
import { DueFlagForNote } from '../../src/features/scheduling/components/due-flag';
import { TodayScreen } from '../../src/features/scheduling/components/today-screen';
import { DueProvider } from '../../src/features/scheduling/due-context';
import { TabScreen } from '../../src/shared/layout/tab-screen';

/** Recaps (ADR 0039): every recap, today's and later ones, then the recent notes. */
export default function RecapsTab() {
  const { t } = useTranslation();
  return (
    <TabScreen>
      <TodayScreen
        heading={
          <Text variant="display" accessibilityRole="header">
            {t('today.title')}
          </Text>
        }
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
