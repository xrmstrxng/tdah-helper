import { Button, Text, radius, useTheme } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useReview } from '../hooks/use-review';
import { getNotePreview } from '../note-preview';
import { NoteCollectionsSection } from './note-collections-section';
import { NoteLinksSection } from './note-links-section';

/** Five notes, one at a time, with buttons instead of swipes (auto-archive rule 9). */
export function ReviewScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const review = useReview();

  if (review.isLoading) return null;
  if (review.isFinished || !review.note) {
    return (
      <View style={[styles.done, { backgroundColor: colors.bg }]}>
        <Text style={styles.center}>
          {review.total === 0 ? t('review.nothing') : t('review.finished')}
        </Text>
        <Button
          label={t('capture.done')}
          onPress={() => {
            router.back();
          }}
        />
      </View>
    );
  }

  const { heading, body } = getNotePreview(review.note);
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text tone="muted" variant="caption">
        {t('review.progress', { current: review.position + 1, total: review.total })}
      </Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text font="bodyStrong">{heading}</Text>
        {body ? <Text>{body}</Text> : null}
      </View>
      <View style={styles.actions}>
        <Button
          testID="review-archive"
          label={t('review.archive')}
          onPress={() => void review.archive()}
        />
        <Button
          testID="review-keep"
          label={t('review.keep')}
          variant="secondary"
          onPress={review.next}
        />
      </View>
      <NoteCollectionsSection key={`c-${review.noteId}`} noteId={review.noteId} />
      <NoteLinksSection key={`l-${review.noteId}`} noteId={review.noteId} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 20, maxWidth: 640, width: '100%', alignSelf: 'center' },
  card: { gap: 8, padding: 16, borderRadius: radius.card, borderWidth: 1 },
  actions: { flexDirection: 'row', gap: 12 },
  done: { flex: 1, gap: 20, padding: 24, justifyContent: 'center' },
  center: { textAlign: 'center' },
});
