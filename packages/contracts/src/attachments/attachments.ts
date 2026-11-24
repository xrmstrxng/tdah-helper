import { z } from 'zod';
import { syncedColumnsShape } from '../sync/columns.js';

/** Image types a note can carry (attachments rule 2). */
export const attachmentMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'] as const;
export const attachmentMimeTypeSchema = z.enum(attachmentMimeTypes);
export type AttachmentMimeType = z.infer<typeof attachmentMimeTypeSchema>;

/** Largest file after compression on the device (attachments rule 3). */
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;

export const attachmentStatuses = ['pending', 'uploaded', 'failed'] as const;
export const attachmentStatusSchema = z.enum(attachmentStatuses);
export type AttachmentStatus = z.infer<typeof attachmentStatusSchema>;

/** Where an attachment's file lives in object storage; only its owner can write there. */
export function attachmentStorageKey(userId: string, attachmentId: string): string {
  return `users/${userId}/attachments/${attachmentId}`;
}

/** An image on a note (docs/domain/attachments.md). The file itself is in object storage. */
export const attachmentRowSchema = z.object({
  note_id: z.uuid(),
  /** Null until the file is uploaded; then always `attachmentStorageKey(user, id)`. */
  storage_key: z.string().max(200).nullable().default(null),
  mime_type: attachmentMimeTypeSchema,
  size_bytes: z.number().int().min(1).max(ATTACHMENT_MAX_BYTES),
  width: z.number().int().positive().nullable().default(null),
  height: z.number().int().positive().nullable().default(null),
  status: attachmentStatusSchema.default('pending'),
  ...syncedColumnsShape,
});
export type AttachmentRow = z.output<typeof attachmentRowSchema>;

/**
 * Asks for a URL to upload one attachment's file. Type and size are plain values here so the
 * API can answer with UNSUPPORTED_MEDIA_TYPE or ATTACHMENT_TOO_LARGE instead of a validation
 * error.
 */
export const attachmentPresignRequestSchema = z.object({
  attachment_id: z.uuid(),
  mime_type: z.string().min(1).max(100),
  size_bytes: z.number().int().min(1),
});
export type AttachmentPresignRequest = z.output<typeof attachmentPresignRequestSchema>;

export const attachmentPresignResponseSchema = z.object({
  /** PUT the file's bytes here with the headers below, before `expires_at`. */
  upload_url: z.url(),
  method: z.literal('PUT'),
  headers: z.record(z.string(), z.string()),
  /** Write this into the row's `storage_key` once the upload succeeds. */
  storage_key: z.string(),
  expires_at: z.iso.datetime({ offset: true }),
});
export type AttachmentPresignResponse = z.output<typeof attachmentPresignResponseSchema>;

/** A short-lived URL to read one attachment's file. */
export const attachmentDownloadResponseSchema = z.object({
  url: z.url(),
  expires_at: z.iso.datetime({ offset: true }),
});
export type AttachmentDownloadResponse = z.output<typeof attachmentDownloadResponseSchema>;
