import { useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { SyncStatus } from '../../../shared/sync/sync-status';

interface InboxScreenProps {
  /** The title, composed by the route. */
  heading: ReactNode;
  /** The search box, its filters and the order, composed by the route. */
  controls: ReactNode;
  /** The notes. */
  list: ReactNode;
}

/** Recaps (ADR 0040): the inbox of every note, with search, filters and an order on top. */
export function InboxScreen({ heading, controls, list }: InboxScreenProps) {
  const { colors } = useTheme();
  const tabBarInset = useTabBarInset();
  return (
    <ScrollView
      testID="recaps-screen"
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
      keyboardShouldPersistTaps="handled"
      // iOS: the list makes room for the keyboard, so a typed date stays in view.
      automaticallyAdjustKeyboardInsets
    >
      <SyncStatus />
      {heading}
      <View style={styles.controls}>{controls}</View>
      {list}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 20,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  controls: { gap: 10 },
});
