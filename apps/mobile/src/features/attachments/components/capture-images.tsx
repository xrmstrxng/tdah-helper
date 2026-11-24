import { Button, Text, useTheme } from '@recto/ui';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import type { useCaptureImages } from '../hooks/use-capture-images';

const THUMB = 72;

/** The capture sheet's images: small previews with a remove tap, then the two pick buttons. */
export function CaptureImages({ images }: { images: ReturnType<typeof useCaptureImages> }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View style={styles.section} testID="capture-images">
      {images.images.length > 0 ? (
        <View style={styles.thumbs}>
          {images.images.map((image, index) => (
            <Pressable
              key={image.uri}
              testID="capture-image"
              accessibilityRole="button"
              accessibilityLabel={t('attachments.removeNumbered', { number: index + 1 })}
              onPress={() => {
                images.remove(image.uri);
              }}
              style={styles.thumb}
            >
              <Image
                source={{ uri: image.uri }}
                contentFit="cover"
                style={[styles.image, { backgroundColor: colors.surface }]}
              />
              <View style={[styles.badge, { backgroundColor: colors.text }]}>
                <Text variant="caption" style={{ color: colors.bg }}>
                  ×
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
      {images.message ? (
        <Text tone="accent" variant="caption" accessibilityRole="alert">
          {t(images.message)}
        </Text>
      ) : null}
      <View style={styles.actions}>
        {Platform.OS === 'web' ? null : (
          <Button
            testID="capture-take-photo"
            label={t('attachments.takePhoto')}
            variant="secondary"
            disabled={images.isAdding}
            onPress={() => void images.add('camera')}
          />
        )}
        <Button
          testID="capture-add-image"
          label={images.isAdding ? t('attachments.adding') : t('attachments.add')}
          variant="secondary"
          disabled={images.isAdding}
          onPress={() => void images.add('library')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: { width: THUMB, height: THUMB },
  image: { width: THUMB, height: THUMB, borderRadius: 10 },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
