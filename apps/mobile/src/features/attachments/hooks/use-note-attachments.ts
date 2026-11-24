import { usePowerSync, useQuery } from '@powersync/react';
import { useState } from 'react';
import { getErrorTranslationKey, type ErrorTranslationKey } from '../../../shared/api/api-error';
import { pickImage } from '../pick-image';
import { NOTE_ATTACHMENTS_SQL, type AttachmentListRow } from '../queries';
import { addAttachment, removeAttachment } from '../repository';

/** A note's images, and picking or removing one. */
export function useNoteAttachments(noteId: string) {
  const db = usePowerSync();
  const { data } = useQuery<AttachmentListRow>(NOTE_ATTACHMENTS_SQL, [noteId]);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<ErrorTranslationKey | undefined>();

  return {
    attachments: data,
    isAdding,
    error,
    add: async () => {
      setError(undefined);
      setIsAdding(true);
      try {
        const image = await pickImage();
        if (image) await addAttachment(db, noteId, image, new Date());
      } catch (caught) {
        setError(getErrorTranslationKey(caught));
      } finally {
        setIsAdding(false);
      }
    },
    remove: (attachmentId: string) => removeAttachment(db, attachmentId, noteId, new Date()),
  };
}
