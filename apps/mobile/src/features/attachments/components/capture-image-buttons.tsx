import { IconButton } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import type { useCaptureImages } from '../hooks/use-capture-images';

/** The camera and the picture icon on the capture toolbar: icons only, like most apps. */
export function CaptureImageButtons({ images }: { images: ReturnType<typeof useCaptureImages> }) {
  const { t } = useTranslation();
  return (
    <>
      {Platform.OS === 'web' ? null : (
        <IconButton
          testID="capture-take-photo"
          name="camera-outline"
          label={t('attachments.takePhoto')}
          disabled={images.isAdding}
          onPress={() => void images.add('camera')}
        />
      )}
      <IconButton
        testID="capture-add-image"
        name="image-outline"
        label={t('attachments.add')}
        busy={images.isAdding}
        onPress={() => void images.add('library')}
      />
    </>
  );
}
