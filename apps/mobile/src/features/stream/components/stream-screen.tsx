import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { DumpBar } from './dump-bar';

interface StreamScreenProps {
  /** Today's mood picker, centered. */
  mood?: ReactNode;
  /** The one card above the dump bar ("Remember this?"), when there is something to show. */
  highlight?: ReactNode;
  /** The optional summary of what matters today (off by default). */
  summary?: ReactNode;
  /** Under the dump bar: today's recaps, composed by the route. */
  recent?: ReactNode;
  /** After them: the blocks of rule 48 (important undated, fav recap, dates, a fact). */
  extras?: ReactNode;
}

/**
 * Home's calm stream (ADR 0039): mood, the highlight card, the optional summary, dump bar,
 * today's recaps. The header and the search live in the tabs layout.
 */
export function StreamScreen({ mood, highlight, summary, recent, extras }: StreamScreenProps) {
  const tabBarInset = useTabBarInset();
  const router = useRouter();

  return (
    <ScrollView
      testID="stream-screen"
      contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
      keyboardShouldPersistTaps="handled"
      // iOS: the list makes room for the keyboard, so a typed date stays in view.
      automaticallyAdjustKeyboardInsets
    >
      {mood ? <View style={styles.mood}>{mood}</View> : null}
      {highlight}
      {summary}
      <DumpBar
        onPress={() => {
          router.push('/notes/new');
        }}
      />
      {recent ? <View style={styles.recent}>{recent}</View> : null}
      {extras ? <View style={styles.extras}>{extras}</View> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 18,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  mood: { alignItems: 'center', gap: 4 },
  recent: { marginTop: 10 },
  extras: { gap: 24, marginTop: 8 },
});
