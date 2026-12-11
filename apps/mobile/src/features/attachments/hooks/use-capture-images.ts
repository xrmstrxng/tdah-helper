import { usePowerSync } from '@powersync/react';
import { useState } from 'react';
import { getErrorTranslationKey, type ErrorTranslationKey } from '../../../shared/api/api-error';
import {
  CameraPermissionDenied,
  pickImage,
  type ImageSource,
  type PickedImage,
} from '../pick-image';
import { addAttachment } from '../repository';

export type CaptureImagesMessage = ErrorTranslationKey | 'attachments.cameraDenied';

/**
 * Images picked on the capture sheet, before the note exists (attachments rule 1): kept as
 * temporary files until `attachTo` turns them into the new note's attachments.
 */
export function useCaptureImages() {
  const db = usePowerSync();
  const [images, setImages] = useState<readonly PickedImage[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState<CaptureImagesMessage | undefined>();

  return {
    images,
    isAdding,
    message,
    add: async (source: ImageSource) => {
      setMessage(undefined);
      setIsAdding(true);
      try {
        const image = await pickImage(source);
        if (image) setImages((current) => [...current, image]);
      } catch (caught) {
        setMessage(
          caught instanceof CameraPermissionDenied
            ? 'attachments.cameraDenied'
            : getErrorTranslationKey(caught),
        );
      } finally {
        setIsAdding(false);
      }
    },
    remove: (uri: string) => {
      setImages((current) => current.filter((image) => image.uri !== uri));
    },
    /** Attaches every picked image to the note just created, in the order they were picked. */
    attachTo: async (noteId: string) => {
      for (const image of images) await addAttachment(db, noteId, image, new Date());
      setImages([]);
    },
  };
}
