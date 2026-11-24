import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useNoteAttachments } from '../hooks/use-note-attachments';
import { AttachmentImage } from './attachment-image';

/** The note's images under its text; nothing when it has none. */
export function NoteAttachmentImages({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const { attachments: data } = useNoteAttachments(noteId);
  if (data.length === 0) return null;
  return (
    <View style={styles.images}>
      {data.map((attachment, index) => (
        <AttachmentImage
          key={attachment.id}
          attachment={attachment}
          label={t('attachments.image', { number: index + 1 })}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  images: { gap: 12 },
});
