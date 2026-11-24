import { useQuery, useStatus } from '@powersync/react';
import { useEffect } from 'react';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { downloadOfflineAttachments } from '../download-offline-attachments';
import { OFFLINE_ATTACHMENTS_SQL, type AttachmentListRow } from '../queries';

/** Keeps the images of "Keep images offline" collections on the device (rule 9). */
export function useOfflineAttachments(isSignedIn: boolean) {
  const { connected } = useStatus();
  const { data } = useQuery<AttachmentListRow>(OFFLINE_ATTACHMENTS_SQL);
  useEffect(() => {
    if (!isSignedIn || !connected || data.length === 0) return;
    void downloadOfflineAttachments(authSession, data);
  }, [isSignedIn, connected, data]);
}
