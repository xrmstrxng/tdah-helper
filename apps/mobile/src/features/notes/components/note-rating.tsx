import Ionicons from '@expo/vector-icons/Ionicons';
import { RATING_MAX } from '@recto/contracts';
import { useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNoteRating } from '../hooks/use-note-rating';

const STARS = Array.from({ length: RATING_MAX }, (_, index) => index + 1);

/**
 * Five stars under the note's text (notes and collections rule 45), no words: a tap sets the
 * rating, tapping the current one clears it. Filled stars are navy, empty ones outlined grey.
 */
export function NoteRating({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const note = useNoteRating(noteId);
  return (
    <View style={styles.stars} accessibilityRole="radiogroup" testID="note-rating">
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
            <Ionicons
              name={isFilled ? 'star' : 'star-outline'}
              size={22}
              color={isFilled ? colors.att : colors.muted}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: 6 },
});
