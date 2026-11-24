import { errorCatalog, type AttachmentPresignResponse } from '@recto/contracts';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { isApiError, NETWORK_ERROR } from '../../shared/api/api-error';
import { requestAuthorized } from '../../shared/api/request-authorized';
import type { AuthSession } from '../../shared/auth/auth-session';
import { findLocalFile, uploadFile } from '../../shared/attachments/attachment-files';
import type { AttachmentListRow } from './queries';
import { setUploadStatus } from './repository';

export type UploadOutcome = 'uploaded' | 'failed' | 'retry-later' | 'not-here';

/** Attachments being sent right now, so overlapping runs never send one twice. */
const inFlight = new Set<string>();

/**
 * Sends one pending attachment: asks the API for a presigned URL, PUTs the kept file, then
 * records its storage key (attachments rule 4). A refusal the API will never change its mind
 * on (too large, wrong type, someone else's) marks it failed; anything else waits for the
 * next run.
 */
export async function uploadAttachment(
  db: CommonPowerSyncDatabase,
  session: AuthSession,
  attachment: AttachmentListRow,
  now: () => Date,
): Promise<UploadOutcome> {
  // Another device added it; only that one has the file.
  if (findLocalFile(attachment.id) === null) return 'not-here';
  let presigned: AttachmentPresignResponse;
  try {
    presigned = await requestAuthorized<AttachmentPresignResponse>(
      session,
      '/v1/attachments/presign',
      {
        method: 'POST',
        body: {
          attachment_id: attachment.id,
          mime_type: attachment.mime_type,
          size_bytes: attachment.size_bytes,
        },
      },
    );
  } catch (error) {
    if (
      isApiError(error) &&
      error.code !== NETWORK_ERROR &&
      !errorCatalog[error.code].retryable &&
      error.status !== undefined &&
      error.status < 500
    ) {
      await setUploadStatus(db, attachment.id, { status: 'failed', storageKey: null }, now());
      return 'failed';
    }
    return 'retry-later';
  }
  try {
    const status = await uploadFile(attachment.id, presigned.upload_url, presigned.headers);
    // An expired URL or a storage hiccup: a fresh URL on the next run.
    if (status < 200 || status >= 300) return 'retry-later';
  } catch {
    return 'retry-later';
  }
  await setUploadStatus(
    db,
    attachment.id,
    { status: 'uploaded', storageKey: presigned.storage_key },
    now(),
  );
  return 'uploaded';
}

/** Sends every pending attachment this device has the file for, one at a time. */
export async function uploadPendingAttachments(
  db: CommonPowerSyncDatabase,
  session: AuthSession,
  pending: readonly AttachmentListRow[],
  now: () => Date,
): Promise<void> {
  for (const attachment of pending) {
    if (inFlight.has(attachment.id)) continue;
    inFlight.add(attachment.id);
    try {
      // Offline: stop here, the next run starts over.
      if ((await uploadAttachment(db, session, attachment, now)) === 'retry-later') return;
    } finally {
      inFlight.delete(attachment.id);
    }
  }
}
