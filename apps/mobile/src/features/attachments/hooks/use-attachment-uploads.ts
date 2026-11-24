import { usePowerSync, useQuery, useStatus } from '@powersync/react';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { PENDING_UPLOADS_SQL, type AttachmentListRow } from '../queries';
import { uploadPendingAttachments } from '../upload-pending-attachments';

const currentTime = () => new Date();

/**
 * The attachment upload queue (attachments rule 4): sends pending files whenever one is
 * added, the connection comes back or the app returns to the foreground.
 */
export function useAttachmentUploads(isSignedIn: boolean) {
  const db = usePowerSync();
  const { connected } = useStatus();
  const { data: pending } = useQuery<AttachmentListRow>(PENDING_UPLOADS_SQL);

  useEffect(() => {
    if (!isSignedIn || !connected || pending.length === 0) return;
    const run = () => void uploadPendingAttachments(db, authSession, pending, currentTime);
    run();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });
    return () => {
      subscription.remove();
    };
  }, [db, isSignedIn, connected, pending]);
}
