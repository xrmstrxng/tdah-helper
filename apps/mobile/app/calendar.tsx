import { formatLocalDate, shiftMonth, toLocalDateTime, type CalendarMonth } from '@recto/core';
import { useTheme } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';
import { MoodCalendar } from '../src/features/mood/components/mood-calendar';
import { DayNotes } from '../src/features/notes/components/day-notes';
import { useNotesByDay } from '../src/features/notes/hooks/use-notes-by-day';
import { useUserTimeZone } from '../src/shared/auth/use-user-time-zone';

/** The month: moods on the grid, the picked day's notes below (mood rules 5 and 6). */
export default function CalendarRoute() {
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  const timeZone = useUserTimeZone();
  const today = toLocalDateTime(new Date(), timeZone);
  const [month, setMonth] = useState<CalendarMonth>({ year: today.year, month: today.month });
  const [selected, setSelected] = useState(formatLocalDate(today));
  const notesByDay = useNotesByDay(month);
  const title = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${selected}T12:00:00Z`));
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
      testID="calendar-screen"
    >
      <MoodCalendar
        month={month}
        onMonthChange={(offset) => {
          setMonth(shiftMonth(month, offset));
        }}
        selected={selected}
        onSelect={setSelected}
        markedDays={new Set(notesByDay.keys())}
      />
      <DayNotes title={title} notes={notesByDay.get(selected) ?? []} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 24, maxWidth: 640, width: '100%', alignSelf: 'center' },
});
