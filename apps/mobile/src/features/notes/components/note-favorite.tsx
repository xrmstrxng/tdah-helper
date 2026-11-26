import { Text, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import { tapLight } from '../../../shared/motion/haptics';
import { useNoteFavorite } from '../hooks/use-note-favorite';

/** The heart on the note page (rule 47): filled in wine when the note is a favorite. */
export function NoteFavorite({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const note = useNoteFavorite(noteId);
  return (
    <Pressable
      testID="note-favorite"
      accessibilityRole="button"
      accessibilityLabel={note.isFavorite ? t('note.unfavorite') : t('note.favorite')}
      accessibilityState={{ selected: note.isFavorite }}
      hitSlop={8}
      style={styles.button}
      onPress={() => {
        tapLight();
        void note.toggle();
      }}
    >
      <Text style={[styles.heart, { color: note.isFavorite ? colors.late : colors.border }]}>
        {note.isFavorite ? '♥' : '♡'}
      </Text>
      <Text variant="caption" tone="muted">
        {t('note.favorite')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heart: { fontSize: 24, lineHeight: 28 },
});
