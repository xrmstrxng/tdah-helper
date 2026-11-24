import { Button, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';
import { useNoteAttachments } from '../hooks/use-note-attachments';

const statusKeys = {
  pending: 'attachments.pending',
  uploaded: 'attachments.uploaded',
  failed: 'attachments.failed',
} as const;

function statusKey(status: string) {
  return status in statusKeys ? statusKeys[status as keyof typeof statusKeys] : statusKeys.pending;
}

/** The note's images: whether each reached the server, removing one, adding another. */
export function NoteAttachmentsSection({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const attachments = useNoteAttachments(noteId);
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('attachments.title')}
      </Text>
      {attachments.attachments.length === 0 ? (
        <Text tone="muted" variant="caption">
          {t('attachments.none')}
        </Text>
      ) : (
        attachments.attachments.map((attachment, index) => (
          <View key={attachment.id} style={styles.row} testID="note-attachment">
            <Text style={styles.name}>
              {t('attachments.image', { number: index + 1 })}
              <Text tone="muted" variant="caption">
                {` · ${t(statusKey(attachment.status))}`}
              </Text>
            </Text>
            <Button
              label={t('attachments.remove')}
              variant="quiet"
              onPress={() => void attachments.remove(attachment.id)}
            />
          </View>
        ))
      )}
      {attachments.error ? (
        <Text tone="late" variant="caption" accessibilityRole="alert">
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
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  name: { flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
