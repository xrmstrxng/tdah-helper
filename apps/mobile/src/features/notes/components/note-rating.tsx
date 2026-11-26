import { RATING_MAX } from '@recto/contracts';
import { Text, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNoteRating } from '../hooks/use-note-rating';

const STARS = Array.from({ length: RATING_MAX }, (_, index) => index + 1);

/**
 * "Rate": five stars under the note's text (notes and collections rule 45). A tap sets the
 * rating; tapping the current one clears it. Filled stars are navy, empty ones grey.
 */
export function NoteRating({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const note = useNoteRating(noteId);
  return (
    <View style={styles.row} testID="note-rating">
      <Text variant="caption" tone="muted">
        {t('note.rate')}
      </Text>
      <View style={styles.stars} accessibilityRole="radiogroup">
        {STARS.map((star) => {
          const isFilled = note.rating !== null && star <= note.rating;
          return (
            <Pressable
              key={star}
              testID={`rating-${String(star)}`}
              accessibilityRole="radio"
              accessibilityLabel={t('note.stars', { count: star })}
              accessibilityState={{ checked: note.rating === star }}
              hitSlop={6}
              onPress={() => void note.set(note.rating === star ? null : star)}
            >
              <Text style={[styles.star, { color: isFilled ? colors.att : colors.border }]}>
                {isFilled ? '★' : '☆'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  stars: { flexDirection: 'row', gap: 4 },
  star: { fontSize: 26, lineHeight: 30 },
});
