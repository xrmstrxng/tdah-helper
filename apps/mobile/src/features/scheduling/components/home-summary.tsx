import { Text, radius, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePreferences } from '../../../shared/preferences/use-preferences';
import { useToday } from '../hooks/use-today';

/** Home summary rule: at most this many items, smaller than the dump bar. */
const SUMMARY_LIMIT = 3;

/**
 * The optional Home summary (preferences rule 1, off by default): today's highlighted items,
 * at most three. Hidden when switched off or when nothing is highlighted.
 */
export function HomeSummary() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const { preferences } = usePreferences();
  const today = useToday();
  const items = [...(today.budget.now ? [today.budget.now] : []), ...today.budget.attention].slice(
    0,
    SUMMARY_LIMIT,
  );
  if (!preferences.home_summary || items.length === 0) return null;
  return (
    <View testID="home-summary" style={[styles.card, { backgroundColor: colors.surface }]}>
      {items.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="link"
          onPress={() => {
            router.navigate('/today');
          }}
          style={styles.row}
        >
          <Text variant="label" tone={item.isOverdue ? 'late' : 'accent'}>
            {item.isOverdue ? t('priority.overdue') : t('priority.high')}
          </Text>
          <Text numberOfLines={1} style={styles.title}>
            {item.title}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 },
  title: { flex: 1 },
});
