import type { AttachmentDownloadResponse } from '@recto/contracts';
import { requestAuthorized } from '../api/request-authorized';
import type { AuthSession } from '../auth/auth-session';

/** A one hour URL to read an uploaded attachment's file (attachments rule 8). */
export async function fetchDownloadUrl(session: AuthSession, attachmentId: string) {
  const { url } = await requestAuthorized<AttachmentDownloadResponse>(
    session,
    `/v1/attachments/${attachmentId}/download`,
  );
  return url;
}
