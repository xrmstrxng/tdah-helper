import { Injectable } from '@nestjs/common';
import {
  AppError,
  syncedTableSchema,
  type SyncOperation,
  type SyncOperationResult,
  type SyncUploadResponse,
} from '@echodump/contracts';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { ZodError } from 'zod';
import { CollectionsService } from '../collections/collections.service.js';
import { NotesService } from '../notes/notes.service.js';
import { TagsService } from '../tags/tags.service.js';

/** Rejected changes are dropped by the device; anything else propagates so it retries. */
function getRejectionCode(error: unknown): string | undefined {
  if (error instanceof ZodError) return 'VALIDATION_FAILED';
  if (error instanceof AppError && !error.retryable) return error.code;
  return undefined;
}

@Injectable()
export class SyncService {
  constructor(
    private readonly notes: NotesService,
    private readonly collections: CollectionsService,
    private readonly tags: TagsService,
    @InjectPinoLogger(SyncService.name) private readonly logger: PinoLogger,
  ) {}

  /**
   * Applies device changes in order, each on its own: one bad change never blocks the others
   * (offline behavior rule 7). Every operation is idempotent, so a retried batch is safe.
   */
  async applyUpload(
    userId: string,
    operations: SyncOperation[],
    now: Date = new Date(),
  ): Promise<SyncUploadResponse> {
    const results: SyncOperationResult[] = [];
    for (const operation of operations) {
      results.push(await this.applyOperation(userId, operation, now));
    }
    return { results };
  }

  private async applyOperation(
    userId: string,
    operation: SyncOperation,
    now: Date,
  ): Promise<SyncOperationResult> {
    const { id, table } = operation;
    try {
      await this.dispatch(userId, operation, now);
      return { id, table, status: 'applied' };
    } catch (error) {
      const code = getRejectionCode(error);
      if (!code) throw error;
      // IDs and codes only: rows may contain note content.
      this.logger.warn({ table, operation: operation.op, code }, 'sync change rejected');
      return { id, table, status: 'rejected', code };
    }
  }

  private dispatch(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    const table = syncedTableSchema.safeParse(operation.table);
    if (!table.success) throw new AppError('SYNC_INVALID_OPERATION');
    switch (table.data) {
      case 'notes':
        return this.notes.applyNoteChange(userId, operation, now);
      case 'note_collections':
        return this.notes.applyMembershipChange(userId, operation, now);
      case 'note_links':
        return this.notes.applyLinkChange(userId, operation, now);
      case 'collections':
        return this.collections.applyCollectionChange(userId, operation, now);
      case 'field_suggestions':
        return this.collections.applyFieldSuggestionChange(userId, operation, now);
      case 'tags':
        return this.tags.applyTagChange(userId, operation, now);
      case 'collection_tags':
        return this.tags.applyCollectionTagChange(userId, operation, now);
    }
  }
}
