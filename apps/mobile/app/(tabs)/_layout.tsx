import { Button, Logo, useTheme } from '@recto/ui';
import { BlurView } from 'expo-blur';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SearchPane } from '../../src/features/notes/components/search-pane';
import { TodayRail } from '../../src/features/scheduling/components/today-rail';
import { useIsWide } from '../../src/shared/layout/use-is-wide';
import { AppHeader } from '../../src/shared/navigation/app-header';
import { RecordButton } from '../../src/shared/navigation/record-button';
import { TabBarInsetContext } from '../../src/shared/navigation/tab-bar-inset';
import { TabButton } from '../../src/shared/navigation/tab-button';

const tabs = [
  { name: 'index', href: '/', labelKey: 'tabs.home', testID: 'tab-home' },
  { name: 'today', href: '/today', labelKey: 'tabs.echoes', testID: 'tab-echoes' },
  { name: 'browse', href: '/browse', labelKey: 'tabs.spaces', testID: 'tab-spaces' },
  { name: 'profile', href: '/profile', labelKey: 'tabs.profile', testID: 'tab-profile' },
] as const;

/**
 * Home, Recaps, Spaces, Profile. On a phone: the brand header with the search above every tab
 * (ADR 0039), and a text-only bottom bar around the record button.
 * On wide web: the same tabs as a sidebar, and a right rail with what comes back today.
 */
export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors, appearance, highContrast } = useTheme();
  const [barHeight, setBarHeight] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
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
      <TabBarInsetContext value={barHeight}>
        <View style={[styles.fill, { paddingTop: insets.top }]}>
          <AppHeader
            isSearching={isSearching}
            onToggleSearch={() => {
              setIsSearching(!isSearching);
            }}
          />
          {isSearching ? <SearchPane /> : null}
          {/* The tabs stay mounted behind the search pane, so nothing is lost on close. */}
          <TabSlot style={[styles.fill, isSearching && styles.hidden]} />
        </View>
      </TabBarInsetContext>
      <TabList
        onLayout={(event) => {
          setBarHeight(event.nativeEvent.layout.height);
        }}
        style={[
          styles.bar,
          {
            // High contrast keeps a solid bar: text behind a blur is harder to read.
            backgroundColor: highContrast ? colors.bg : `${colors.bg}CC`,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        {highContrast ? null : (
          <BlurView
            tint={appearance === 'dark' ? 'dark' : 'light'}
            intensity={40}
            style={StyleSheet.absoluteFill}
          />
        )}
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
  hidden: { display: 'none' },
  row: { flexDirection: 'row' },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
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
