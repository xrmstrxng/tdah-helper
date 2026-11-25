import { Text, radius, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { NoteListItem } from '../../notes/components/note-list-item';
import { useResurfacedToday } from '../hooks/use-resurfaced-today';

/**
 * Home's main card, "Remember this?": today's resurfaced notes on a surface above the dump bar.
 * Nothing when there are none (no collection brings notes back, or the limit is 0).
 */
export function RememberThis() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const { notes } = useResurfacedToday();
  if (notes.length === 0) return null;
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]} testID="remember-this">
      <Text variant="label" tone="accent" accessibilityRole="header">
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
  card: {
    borderRadius: radius.card,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
    gap: 6,
  },
});
