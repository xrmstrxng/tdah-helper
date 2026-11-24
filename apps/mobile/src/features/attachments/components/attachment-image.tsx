import { Text, useTheme } from '@recto/ui';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useAttachmentSource } from '../hooks/use-attachment-source';
import type { AttachmentListRow } from '../queries';

/** One image of a note at full width, or "Available when online" while it cannot load. */
export function AttachmentImage({
  attachment,
  label,
}: {
  attachment: AttachmentListRow;
  label: string;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const source = useAttachmentSource(attachment);
  const aspectRatio =
    attachment.width && attachment.height ? attachment.width / attachment.height : 4 / 3;

  if (source.kind !== 'image') {
    return (
      <View
        style={[styles.placeholder, { aspectRatio, backgroundColor: colors.surface }]}
        accessibilityLabel={label}
      >
        {source.kind === 'offline' ? (
          <Text tone="muted" variant="caption">
            {t('attachments.availableOnline')}
          </Text>
        ) : null}
      </View>
    );
  }
  return (
    <Image
      testID="note-attachment-image"
      source={{ uri: source.uri, cacheKey: source.cacheKey }}
      cachePolicy="disk"
      contentFit="cover"
      transition={0}
      accessibilityLabel={label}
      style={[styles.image, { aspectRatio, backgroundColor: colors.surface }]}
    />
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', borderRadius: 12 },
  placeholder: {
    width: '100%',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
});
