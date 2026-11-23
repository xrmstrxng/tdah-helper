import { Text, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DateLine } from '../../../shared/time/date-line';
import { formatDateParts } from '../../../shared/time/format-date-parts';
import { useNow } from '../../../shared/time/use-now';
import { getGreetingKey } from '../greeting';
import { DumpBar } from './dump-bar';

/** The greeting changes a few times a day; a minute is plenty. */
const REFRESH_MS = 60_000;

interface HomeScreenProps {
  /** Today's mood picker. */
  mood?: ReactNode;
  /** The optional summary of what matters today (off by default). */
  summary?: ReactNode;
  /** How many echoes come back today, linking to Echoes. */
  echoes?: ReactNode;
  /** The newest notes. */
  recent?: ReactNode;
}

// Order from ADR 0032: date, mood, greeting, the optional summary, dump bar, echoes today,
// recent notes.
export function HomeScreen({ mood, summary, echoes, recent }: HomeScreenProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const tabBarInset = useTabBarInset();
  const router = useRouter();
  const now = useNow(REFRESH_MS);

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
        keyboardShouldPersistTaps="handled"
      >
        <DateLine parts={formatDateParts(now, { locale: i18n.language, withTime: false })} />
        {mood}
        <Text variant="display" accessibilityRole="header">
          {t(`home.greeting.${getGreetingKey(now.getHours())}`)}
        </Text>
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
    paddingTop: 16,
    paddingBottom: 32,
    gap: 18,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  recent: { marginTop: 10 },
});
