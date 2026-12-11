import { moodValues } from '@recto/contracts';
import { buildMonthGrid, type CalendarMonth } from '@recto/core';
import { Button, Text, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useMoodMonth } from '../hooks/use-mood-month';
import { MoodFace } from './mood-face';

interface MoodCalendarProps {
  month: CalendarMonth;
  onMonthChange: (offset: number) => void;
  selected: string | null;
  onSelect: (localDate: string) => void;
  /** Days that have notes written on them: a small dot under the number. */
  markedDays: ReadonlySet<string>;
}

const utcDate = (localDate: string) => new Date(`${localDate}T12:00:00Z`);

/** The month at a glance: each day's mood face, a dot where notes were written (mood rule 5). */
export function MoodCalendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  markedDays,
}: MoodCalendarProps) {
  const { t, i18n } = useTranslation();
  const { colors, moodScale } = useTheme();
  const moods = useMoodMonth(month);
  const weeks = buildMonthGrid(month);
  const title = new Intl.DateTimeFormat(i18n.language, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(month.year, month.month - 1, 15)));
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: 'narrow', timeZone: 'UTC' });
  const dayLabel = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <Button
          label="‹"
          variant="quiet"
          accessibilityLabel={t('calendar.previous')}
          onPress={() => {
            onMonthChange(-1);
          }}
        />
        <Text font="bodyStrong" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Button
          label="›"
          variant="quiet"
          accessibilityLabel={t('calendar.next')}
          onPress={() => {
            onMonthChange(1);
          }}
        />
      </View>
      <View style={styles.week}>
        {/* 2026-11-01 is a Sunday: seven days from it name the columns. */}
        {Array.from({ length: 7 }, (_, index) => (
          <Text key={index} tone="muted" variant="caption" style={styles.cell}>
            {weekday.format(utcDate(`2026-11-0${String(index + 1)}`))}
          </Text>
        ))}
      </View>
      {weeks.map((week, row) => (
        <View key={row} style={styles.week}>
          {week.map((localDate, column) => {
            if (localDate === null) return <View key={column} style={styles.cell} />;
            const mood = moods.get(localDate);
            const color = mood ? (moodScale[moodValues.indexOf(mood)] ?? colors.muted) : null;
            const isSelected = localDate === selected;
            const label = [
              dayLabel.format(utcDate(localDate)),
              mood ? t(`mood.value.${mood}`) : null,
              markedDays.has(localDate) ? t('calendar.hasNotes') : null,
            ]
              .filter(Boolean)
              .join(', ');
            return (
              <Pressable
                key={localDate}
                testID={`calendar-${localDate}`}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  onSelect(localDate);
                }}
                style={[
                  styles.cell,
                  styles.day,
                  isSelected && { borderColor: colors.text, borderWidth: 1.5 },
                ]}
              >
                {mood && color ? (
                  <MoodFace value={mood} size={26} ink={color} />
                ) : (
                  <Text tone="muted" variant="caption">
                    {String(Number(localDate.slice(8)))}
                  </Text>
                )}
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: markedDays.has(localDate) ? colors.text : 'transparent' },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: 6 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { textTransform: 'capitalize' },
  week: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', textAlign: 'center' },
  day: {
    paddingVertical: 6,
    gap: 3,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
