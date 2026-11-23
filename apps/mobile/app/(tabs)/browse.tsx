import { useTheme } from '@recto/ui';
import { ScrollView, StyleSheet } from 'react-native';
import { BrowseLinks } from '../../src/features/browse/components/browse-links';
import { SpacesList } from '../../src/features/collections/components/spaces-list';
import { TabScreen } from '../../src/shared/layout/tab-screen';
import { SyncStatus } from '../../src/shared/sync/sync-status';

/** The Spaces tab: spaces first, then "More". Code name: browse. */
export default function SpacesTab() {
  const { colors } = useTheme();
  return (
    <TabScreen>
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
        <SyncStatus />
        <SpacesList />
        <BrowseLinks />
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 32,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
});
