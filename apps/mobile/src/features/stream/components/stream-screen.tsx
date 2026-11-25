import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { DumpBar } from './dump-bar';

interface StreamScreenProps {
  /** The screen title, composed by the route. */
  heading?: ReactNode;
  /** The search box under the title, composed by the route. */
  search?: ReactNode;
  /** While searching: the matching notes, shown instead of the stream. */
  results?: ReactNode;
  /** Today's mood picker, centered. */
  mood?: ReactNode;
  /** The one card above the dump bar ("Remember this?"), when there is something to show. */
  highlight?: ReactNode;
  /** The optional summary of what matters today (off by default). */
  summary?: ReactNode;
  /** How many recaps come back today, linking to Home. */
  echoes?: ReactNode;
  /** The newest notes. */
  recent?: ReactNode;
}

/**
 * The calm stream, on the Recaps tab since ADR 0038 (it was Home): heading, search, mood, the
 * highlight card, the optional summary, dump bar, recaps today, recent notes.
 */
export function StreamScreen(props: StreamScreenProps) {
  const { heading, search, results, mood, highlight, summary, echoes, recent } = props;
  const tabBarInset = useTabBarInset();
  const router = useRouter();

  return (
    <ScrollView
      testID="stream-screen"
      contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
      keyboardShouldPersistTaps="handled"
    >
      {heading}
      {search}
      {results ?? (
        <>
          {mood ? <View style={styles.mood}>{mood}</View> : null}
          {highlight}
          {summary}
          <DumpBar
            onPress={() => {
              router.push('/notes/new');
            }}
          />
          {echoes}
          {recent ? <View style={styles.recent}>{recent}</View> : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 18,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  mood: { alignItems: 'center', gap: 4 },
  recent: { marginTop: 10 },
});
