import { Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { formatDateParts } from '../../../shared/time/format-date-parts';
import { useRecentNotes } from '../hooks/use-recent-notes';
import { NoteListItem } from './note-list-item';

interface RecentNotesProps {
  /** What goes at the right of a note's row, such as the due flag the route composes. */
  renderTrailing?: ((noteId: string) => ReactNode) | undefined;
}

/** Home's "Recent" section: the newest notes, wherever they live. */
export function RecentNotes({ renderTrailing }: RecentNotesProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const recent = useRecentNotes();
  // A dated note shows "Para" and its date; others show "Escrita" and when (rule 28).
  const datePartsOf = (note: (typeof recent.notes)[number]) =>
    note.starts_at
      ? formatDateParts(new Date(note.starts_at), {
          locale: i18n.language,
          withTime: note.all_day !== 1,
        })
      : undefined;
  const time = new Intl.DateTimeFormat(i18n.language, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('home.recent')}
      </Text>
      {recent.notes.length === 0 && !recent.isLoading ? (
        <Text tone="muted">{t('home.recentEmpty')}</Text>
      ) : null}
      {recent.notes.map((note) => (
        <NoteListItem
          key={note.id}
          note={note}
          meta={t('home.writtenAt', { when: time.format(new Date(note.last_touched_at)) })}
          dateParts={datePartsOf(note)}
          dateLead={t('home.dueOn')}
          trailing={renderTrailing?.(note.id)}
          onOpen={() => {
            router.push({ pathname: '/notes/[id]', params: { id: note.id } });
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
});
