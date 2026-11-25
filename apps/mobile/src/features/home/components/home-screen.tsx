import { useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DumpBar } from './dump-bar';

interface HomeScreenProps {
  /** Today's mood picker, centered. */
  mood?: ReactNode;
  /** The one card above the dump bar ("Remember this?"), when there is something to show. */
  highlight?: ReactNode;
  /** The optional summary of what matters today (off by default). */
  summary?: ReactNode;
  /** How many echoes come back today, linking to Echoes. */
  echoes?: ReactNode;
  /** The newest notes. */
  recent?: ReactNode;
}

// Order from ADR 0037: mood, the highlight card, the optional summary, dump bar, echoes today,
// recent notes. No date and no greeting: the maintainer found the screen too full.
export function HomeScreen({ mood, highlight, summary, echoes, recent }: HomeScreenProps) {
  const { colors } = useTheme();
  const tabBarInset = useTabBarInset();
  const router = useRouter();

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
        keyboardShouldPersistTaps="handled"
      >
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 18,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  mood: { alignItems: 'center', gap: 4 },
  recent: { marginTop: 10 },
});
