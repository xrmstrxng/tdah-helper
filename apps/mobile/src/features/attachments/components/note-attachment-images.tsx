import { Button, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';
import { useNoteAttachments } from '../hooks/use-note-attachments';
import { AttachmentImage } from './attachment-image';

const statusKeys = { pending: 'attachments.pending', failed: 'attachments.failed' } as const;

function statusKey(status: string) {
  return status in statusKeys ? statusKeys[status as keyof typeof statusKeys] : undefined;
}

/**
 * The note's images right under its text, each with a quiet "Remove" (and a word when it
 * has not reached the server), then "Take photo" and "Add image" (attachments rule 1).
 */
export function NoteAttachmentImages({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const attachments = useNoteAttachments(noteId);
  return (
    <View style={styles.section} testID="note-images">
      {attachments.attachments.map((attachment, index) => {
        const status = statusKey(attachment.status);
        return (
          <View key={attachment.id} style={styles.image} testID="note-attachment">
            <AttachmentImage
              attachment={attachment}
              label={t('attachments.image', { number: index + 1 })}
            />
            <View style={styles.caption}>
              <Text tone="muted" variant="caption" style={styles.status}>
                {status ? t(status) : ''}
              </Text>
              <Button
                label={t('attachments.remove')}
                variant="quiet"
                onPress={() => void attachments.remove(attachment.id)}
              />
            </View>
          </View>
        );
      })}
      {attachments.error ? (
        <Text tone="accent" variant="caption" accessibilityRole="alert">
          {t(attachments.error)}
        </Text>
      ) : null}
      <View style={styles.actions}>
        {/* The browser has no camera sheet worth offering; the library picker covers it. */}
        {Platform.OS === 'web' ? null : (
          <Button
            testID="note-take-photo"
            label={t('attachments.takePhoto')}
            variant="secondary"
            disabled={attachments.isAdding}
            onPress={() => void attachments.add('camera')}
          />
        )}
        <Button
          testID="note-add-attachment"
          label={attachments.isAdding ? t('attachments.adding') : t('attachments.add')}
          variant="secondary"
          disabled={attachments.isAdding}
          onPress={() => void attachments.add('library')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  image: { gap: 2 },
  caption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  status: { flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
