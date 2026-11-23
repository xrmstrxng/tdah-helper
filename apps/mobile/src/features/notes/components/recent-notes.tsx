import { Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useRecentNotes } from '../hooks/use-recent-notes';
import { NoteListItem } from './note-list-item';

/** Home's "Recent" section: the newest notes, wherever they live. */
export function RecentNotes() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const recent = useRecentNotes();
  const day = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const dayAndTime = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  // A dated note shows its date; others show when they were written.
  const metaOf = (note: (typeof recent.notes)[number]) => {
    if (!note.starts_at) return time.format(new Date(note.last_touched_at));
    const startsAt = new Date(note.starts_at);
    return note.all_day === 1 ? day.format(startsAt) : dayAndTime.format(startsAt);
  };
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
          meta={metaOf(note)}
          metaTone={note.starts_at ? 'accent' : 'muted'}
          onOpen={() => {
            router.push({ pathname: '/notes/[id]', params: { id: note.id } });
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 2 },
});
