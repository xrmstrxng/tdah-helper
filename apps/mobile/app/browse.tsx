import { useTheme } from '@echodump/ui';
import { ScrollView } from 'react-native';
import { AccountSummary } from '../src/features/auth/components/account-summary';
import { BrowseLinks } from '../src/features/browse/components/browse-links';
import { SyncStatus } from '../src/shared/sync/sync-status';

export default function BrowseScreen() {
  const { colors } = useTheme();
  return (
    <ScrollView style={{ backgroundColor: colors.bg }}>
      <SyncStatus />
      <BrowseLinks />
      <AccountSummary />
    </ScrollView>
  );
}
