import { Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { NoteListItem } from '../../notes/components/note-list-item';
import { useResurfacedToday } from '../hooks/use-resurfaced-today';

/** Home's "Remember this?": today's resurfaced notes; nothing when there are none. */
export function RememberThis() {
  const { t } = useTranslation();
  const router = useRouter();
  const { notes } = useResurfacedToday();
  if (notes.length === 0) return null;
  return (
    <View style={styles.section} testID="remember-this">
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('home.rememberThis')}
      </Text>
      {notes.map((note) => (
        <NoteListItem
          key={note.id}
          note={note}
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
