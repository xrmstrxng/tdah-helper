import { useTheme } from '@recto/ui';
import { ScrollView } from 'react-native';
import { AccountSummary } from '../../src/features/auth/components/account-summary';
import { BrowseLinks } from '../../src/features/browse/components/browse-links';
import { TabScreen } from '../../src/shared/layout/tab-screen';
import { SyncStatus } from '../../src/shared/sync/sync-status';

export default function SpacesTab() {
  const { colors } = useTheme();
  return (
    <TabScreen>
      <ScrollView style={{ backgroundColor: colors.bg }}>
        <SyncStatus />
        <BrowseLinks />
        <AccountSummary />
      </ScrollView>
    </TabScreen>
  );
}
