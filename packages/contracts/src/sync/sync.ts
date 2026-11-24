import { z } from 'zod';

/** Tables a device may write. Everything else is server-only. */
export const syncedTables = [
  'notes',
  'note_collections',
  'note_links',
  'collections',
  'tags',
  'collection_tags',
  'field_suggestions',
  'events',
  'event_occurrences',
  'reminders',
  'mood_entries',
  'user_preferences',
  'notification_settings',
  'attachments',
] as const;
export const syncedTableSchema = z.enum(syncedTables);
export type SyncedTable = z.infer<typeof syncedTableSchema>;

/**
 * One change from the device's upload queue (PowerSync CRUD entry). PUT creates or replaces a
 * row, PATCH changes some columns, DELETE soft-deletes (the row stays as a Trash tombstone).
 */
export const syncOperationSchema = z.object({
  op: z.enum(['PUT', 'PATCH', 'DELETE']),
  table: z.string().max(64),
  id: z.uuid(),
  data: z.record(z.string(), z.unknown()).optional(),
});
export type SyncOperation = z.infer<typeof syncOperationSchema>;

export const SYNC_UPLOAD_MAX_OPERATIONS = 100;

export const syncUploadRequestSchema = z.object({
  operations: z.array(syncOperationSchema).min(1).max(SYNC_UPLOAD_MAX_OPERATIONS),
});
export type SyncUploadRequest = z.infer<typeof syncUploadRequestSchema>;

/**
 * Per operation result. A rejected operation is never retried: the device drops it, shows a
 * notice and moves on (docs/domain/offline-behavior.md rule 7).
 */
export const syncOperationResultSchema = z.object({
  id: z.uuid(),
  table: z.string(),
  status: z.enum(['applied', 'rejected']),
  code: z.string().optional(),
});
export type SyncOperationResult = z.infer<typeof syncOperationResultSchema>;

export const syncUploadResponseSchema = z.object({
  results: z.array(syncOperationResultSchema),
});
export type SyncUploadResponse = z.infer<typeof syncUploadResponseSchema>;

/** What the device needs to open a sync connection. */
export const syncCredentialsSchema = z.object({
  endpoint: z.url(),
  token: z.string(),
  expiresAt: z.iso.datetime(),
});
export type SyncCredentials = z.infer<typeof syncCredentialsSchema>;
