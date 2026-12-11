import { Injectable } from '@nestjs/common';
import {
  AppError,
  ATTACHMENT_MAX_BYTES,
  attachmentMimeTypeSchema,
  attachmentRowSchema,
  attachmentStorageKey,
  type AttachmentDownloadResponse,
  type AttachmentPresignRequest,
  type AttachmentPresignResponse,
  type SyncOperation,
} from '@recto/contracts';
import { ObjectStorage } from '../../shared/storage/object-storage.js';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { NotesService } from '../notes/notes.service.js';
import { AttachmentsRepository } from './attachments.repository.js';

@Injectable()
export class AttachmentsService {
  constructor(
    private readonly repository: AttachmentsRepository,
    private readonly notes: NotesService,
    private readonly storage: ObjectStorage,
  ) {}

  /** An attachment hangs off one of the caller's notes; its file key is always its own. */
  applyAttachmentChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: attachmentRowSchema,
      repository: this.repository.rows,
      notFoundCode: 'ATTACHMENT_NOT_FOUND',
      check: async ({ note_id: noteId, storage_key: storageKey }, id) => {
        if (noteId) await this.notes.assertOwnsNote(userId, noteId);
        // A device can only point at the file it uploaded with its own presigned URL.
        if (storageKey && storageKey !== attachmentStorageKey(userId, id)) {
          throw new AppError('FORBIDDEN');
        }
      },
    });
  }

  /** A URL to upload one attachment's file (attachments rules 2 and 3). */
  async presignUpload(
    userId: string,
    request: AttachmentPresignRequest,
    now: Date,
  ): Promise<AttachmentPresignResponse> {
    const mimeType = attachmentMimeTypeSchema.safeParse(request.mime_type);
    if (!mimeType.success) throw new AppError('UNSUPPORTED_MEDIA_TYPE');
    if (request.size_bytes > ATTACHMENT_MAX_BYTES) throw new AppError('ATTACHMENT_TOO_LARGE');
    // Someone else's attachment id looks exactly like a missing one.
    const ownerId = await this.repository.rows.findOwnerId(request.attachment_id);
    if (ownerId !== undefined && ownerId !== userId) throw new AppError('ATTACHMENT_NOT_FOUND');

    const key = attachmentStorageKey(userId, request.attachment_id);
    const upload = await this.storage.presignUpload(key, mimeType.data, request.size_bytes, now);
    return {
      upload_url: upload.url,
      method: 'PUT',
      headers: upload.headers,
      storage_key: key,
      expires_at: upload.expiresAt.toISOString(),
    };
  }

  /** A URL to read one of the caller's uploaded attachments (attachments rule 8). */
  async presignDownload(
    userId: string,
    attachmentId: string,
    now: Date,
  ): Promise<AttachmentDownloadResponse> {
    const key = await this.repository.findStorageKey(userId, attachmentId);
    // Missing, trashed, someone else's or not uploaded yet all look the same.
    if (!key) throw new AppError('ATTACHMENT_NOT_FOUND');
    const download = await this.storage.presignDownload(key, now);
    return { url: download.url, expires_at: download.expiresAt.toISOString() };
  }

  /**
   * Removes every file of a user, right before the account goes (the rows follow by cascade).
   * A failure here stops the deletion, so no account disappears leaving files behind.
   */
  async deleteFilesOf(userId: string): Promise<void> {
    const keys = await this.repository.findStorageKeysOf(userId);
    await this.storage.deleteObjects(keys);
  }

  /** Removes purged attachments and their files; runs before the notes purge. */
  async purgeTrashedBefore(cutoff: Date): Promise<number> {
    const purgeable = await this.repository.findPurgeable(cutoff);
    const keys = purgeable.flatMap(({ storageKey }) => (storageKey ? [storageKey] : []));
    // Files first: a failure leaves the rows, so the next run tries again.
    await this.storage.deleteObjects(keys);
    return this.repository.deleteRows(purgeable.map(({ id }) => id));
  }
}
