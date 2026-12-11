import type { AuthSession } from '../../shared/auth/auth-session';
import { downloadFile, findLocalFile } from '../../shared/attachments/attachment-files';
import { fetchDownloadUrl } from '../../shared/attachments/fetch-download-url';
import type { AttachmentListRow } from './queries';

/** Attachments being downloaded right now, so overlapping runs never fetch one twice. */
const inFlight = new Set<string>();

/**
 * Downloads the files of offline collections that are not on the device yet (rule 9). Stops
 * at the first failure (usually offline); the next run starts over.
 */
export async function downloadOfflineAttachments(
  session: AuthSession,
  attachments: readonly AttachmentListRow[],
): Promise<void> {
  for (const attachment of attachments) {
    if (inFlight.has(attachment.id) || findLocalFile(attachment.id) !== null) continue;
    inFlight.add(attachment.id);
    try {
      await downloadFile(attachment.id, await fetchDownloadUrl(session, attachment.id));
    } catch {
      return;
    } finally {
      inFlight.delete(attachment.id);
    }
  }
}
