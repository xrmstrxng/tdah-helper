import { usePowerSync, useQuery } from '@powersync/react';
import { useState } from 'react';
import { getErrorTranslationKey, type ErrorTranslationKey } from '../../../shared/api/api-error';
import { CameraPermissionDenied, pickImage, type ImageSource } from '../pick-image';
import { NOTE_ATTACHMENTS_SQL, type AttachmentListRow } from '../queries';
import { addAttachment, removeAttachment } from '../repository';

/** A note's images, and picking or removing one. */
export function useNoteAttachments(noteId: string) {
  const db = usePowerSync();
  const { data } = useQuery<AttachmentListRow>(NOTE_ATTACHMENTS_SQL, [noteId]);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<
    ErrorTranslationKey | 'attachments.cameraDenied' | undefined
  >();

  return {
    attachments: data,
    isAdding,
    error,
    /** Picks from the library or takes a photo, then attaches it (attachments rule 1). */
    add: async (source: ImageSource) => {
      setError(undefined);
      setIsAdding(true);
      try {
        const image = await pickImage(source);
        if (image) await addAttachment(db, noteId, image, new Date());
      } catch (caught) {
        setError(
          caught instanceof CameraPermissionDenied
            ? 'attachments.cameraDenied'
            : getErrorTranslationKey(caught),
        );
      } finally {
        setIsAdding(false);
      }
    },
    remove: (attachmentId: string) => removeAttachment(db, attachmentId, noteId, new Date()),
  };
}
