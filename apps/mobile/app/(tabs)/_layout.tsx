import { useTheme } from '@recto/ui';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RecordButton } from '../../src/shared/navigation/record-button';
import { TabButton } from '../../src/shared/navigation/tab-button';

/** Home, Echoes, record, Spaces, Search. Text-only tabs; capture is one tap from each. */
export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs style={[styles.tabs, { backgroundColor: colors.bg }]}>
      <TabSlot style={styles.tabs} />
      <TabList
        style={[
          styles.bar,
          {
            backgroundColor: colors.bg,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <TabTrigger name="index" href="/" asChild>
          <TabButton label={t('tabs.home')} testID="tab-home" />
        </TabTrigger>
        <TabTrigger name="today" href="/today" asChild>
          <TabButton label={t('tabs.echoes')} testID="tab-echoes" />
        </TabTrigger>
        <RecordButton />
        <TabTrigger name="browse" href="/browse" asChild>
          <TabButton label={t('tabs.spaces')} testID="tab-spaces" />
        </TabTrigger>
        <TabTrigger name="search" href="/search" asChild>
          <TabButton label={t('tabs.search')} testID="tab-search" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabs: { flex: 1 },
  bar: {
    alignItems: 'center',
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
