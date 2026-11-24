import { useStatus } from '@powersync/react';
import { useEffect, useState } from 'react';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { findLocalFile } from '../../../shared/attachments/attachment-files';
import { fetchDownloadUrl } from '../../../shared/attachments/fetch-download-url';
import type { AttachmentListRow } from '../queries';

export type AttachmentSource =
  { kind: 'image'; uri: string; cacheKey: string } | { kind: 'loading' } | { kind: 'offline' };

/**
 * Where to show an attachment from: the file on the device, else a download URL. The image
 * cache is keyed by the attachment, so a fresh URL never downloads it again (rule 8).
 */
export function useAttachmentSource(attachment: AttachmentListRow): AttachmentSource {
  const { connected } = useStatus();
  const local = findLocalFile(attachment.id);
  const [remote, setRemote] = useState<string | null>(null);
  const canFetch = local === null && attachment.storage_key !== null && connected;

  useEffect(() => {
    if (!canFetch) return;
    let active = true;
    fetchDownloadUrl(authSession, attachment.id).then(
      (url) => {
        if (active) setRemote(url);
      },
      () => {
        // Offline or not found: the placeholder stays.
      },
    );
    return () => {
      active = false;
    };
  }, [canFetch, attachment.id]);

  if (local !== null) return { kind: 'image', uri: local, cacheKey: attachment.id };
  if (remote !== null) return { kind: 'image', uri: remote, cacheKey: attachment.id };
  return canFetch ? { kind: 'loading' } : { kind: 'offline' };
}
