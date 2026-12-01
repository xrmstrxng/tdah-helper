import { useTheme } from '@recto/ui';
import { useState } from 'react';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SearchPane } from '../../src/features/notes/components/search-pane';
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
 * On wide web the root layout's frame holds the sidebar and the rail around every screen; the
 * triggers here only tell the router which routes are tabs, and stay out of sight.
 */
export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [barHeight, setBarHeight] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const insets = useSafeAreaInsets();
  const isWide = useIsWide();
  const triggers = (placement: 'bar' | 'side') =>
    tabs.map((tab) => (
      <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
        <TabButton
          label={t(tab.labelKey)}
          // The wide sidebar's links carry the IDs; the hidden triggers must not double them.
          testID={placement === 'bar' ? tab.testID : undefined}
          placement={placement}
        />
      </TabTrigger>
    ));

  if (isWide) {
    return (
      <Tabs style={[styles.fill, { backgroundColor: colors.bg }]}>
        {/* Triggers must be direct children (or in a fragment) for the router to see them. */}
        <TabList style={styles.hidden}>
          <>{triggers('side')}</>
        </TabList>
        <TabSlot style={styles.fill} />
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
            // Solid since 2026-11-25: the maintainer found the translucent, blurred bar unclear.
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
  hidden: { display: 'none' },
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
});
