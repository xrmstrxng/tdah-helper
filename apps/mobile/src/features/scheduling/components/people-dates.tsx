import { compareLocalDates, toLocalDateTime } from '@recto/core';
import { Text, radius, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useToday, type TodayItem } from '../hooks/use-today';

/** Home shows the next few; the rest wait on Recaps in the Upcoming order. */
const LIMIT = 4;

/**
 * Home's "Dates coming up" (rule 48): people's dates within the next 30 days (birthdays and
 * the other fields that make events), as small tiles with the days left, not as note rows.
 */
export function PeopleDates() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const today = useToday();
  const dates = today.scheduled.filter((item) => item.isPersonDate).slice(0, LIMIT);
  if (dates.length === 0) return null;
  const now = toLocalDateTime(today.now, today.timeZone);
  const daysUntil = (item: TodayItem) =>
    compareLocalDates(toLocalDateTime(item.startsAt, today.timeZone), now);
  return (
    <View style={styles.section} testID="people-dates">
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('home.peopleDates')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {dates.map((item) => {
          const days = daysUntil(item);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="link"
              onPress={() => {
                if (item.collectionId) {
                  router.push({ pathname: '/people/[id]', params: { id: item.collectionId } });
                }
              }}
              style={({ pressed }) => [
                styles.tile,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && styles.pressed,
              ]}
            >
              <Text variant="title" tone="accent">
                {days === 0 ? t('home.todayShort') : t('home.inDays', { count: days })}
              </Text>
              <Text font="bodyStrong" numberOfLines={1}>
                {item.title}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {item.fieldKey === 'birthday'
                  ? t('fieldSuggestions.birthday')
                  : t('home.personDate')}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', gap: 10, paddingVertical: 2 },
  tile: {
    minWidth: 132,
    maxWidth: 180,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 2,
  },
  pressed: { opacity: 0.85 },
});
