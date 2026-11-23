import { Button, Logo, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TodayRail } from '../../src/features/scheduling/components/today-rail';
import { useIsWide } from '../../src/shared/layout/use-is-wide';
import { RecordButton } from '../../src/shared/navigation/record-button';
import { TabButton } from '../../src/shared/navigation/tab-button';

const tabs = [
  { name: 'index', href: '/', labelKey: 'tabs.home', testID: 'tab-home' },
  { name: 'today', href: '/today', labelKey: 'tabs.echoes', testID: 'tab-echoes' },
  { name: 'browse', href: '/browse', labelKey: 'tabs.spaces', testID: 'tab-spaces' },
  { name: 'profile', href: '/profile', labelKey: 'tabs.profile', testID: 'tab-profile' },
] as const;

/**
 * Home, Recaps, Spaces, Profile. Search lives on Recaps. On a phone: a text-only bottom bar around the record button.
 * On wide web: the same tabs as a sidebar, and a right rail with what comes back today.
 */
export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isWide = useIsWide();
  const triggers = (placement: 'bar' | 'side') =>
    tabs.map((tab) => (
      <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
        <TabButton label={t(tab.labelKey)} testID={tab.testID} placement={placement} />
      </TabTrigger>
    ));

  if (isWide) {
    return (
      <Tabs style={[styles.fill, styles.row, { backgroundColor: colors.bg }]}>
        <TabList style={[styles.sidebar, { borderRightColor: colors.border }]}>
          <View style={styles.logo}>
            <Logo size={26} />
          </View>
          <Button
            testID="sidebar-new-note"
            label={t('createNote.title')}
            onPress={() => {
              router.push('/notes/new');
            }}
          />
          {/* Triggers must be direct children (or in a fragment) for the router to see them. */}
          <>{triggers('side')}</>
        </TabList>
        <TabSlot style={styles.fill} />
        <TodayRail />
      </Tabs>
    );
  }

  const [home, echoes, spaces, profile] = triggers('bar');
  return (
    <Tabs style={[styles.fill, { backgroundColor: colors.bg }]}>
      <TabSlot style={styles.fill} />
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
        {home}
        {echoes}
        <RecordButton />
        {spaces}
        {profile}
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row' },
  bar: {
    alignItems: 'center',
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  sidebar: {
    width: 244,
    flexDirection: 'column',
    justifyContent: 'flex-start',
    gap: 20,
    padding: 20,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  logo: { paddingVertical: 8 },
});
