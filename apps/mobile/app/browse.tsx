import { useTheme } from '@echodump/ui';
import { View } from 'react-native';
import { AccountSummary } from '../src/features/auth/components/account-summary';
import { PlaceholderScreen } from '../src/shared/layout/placeholder-screen';

// Phases 3 and 4 replace the placeholder with Today, collections, people and search.
export default function BrowseScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PlaceholderScreen />
      <AccountSummary />
    </View>
  );
}
