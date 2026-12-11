import { Injectable } from '@nestjs/common';
import { moodEntryRowSchema, type SyncOperation } from '@recto/contracts';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { assertSamePairRow } from '../../shared/sync/assert-same-pair-row.js';
import { MoodRepository } from './mood.repository.js';

@Injectable()
export class MoodService {
  constructor(private readonly repository: MoodRepository) {}

  /** One row per user and local day (mood rule 2): devices reuse it to change or clear. */
  applyEntryChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: moodEntryRowSchema,
      repository: this.repository.entries,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async ({ local_date: localDate }, id) => {
        if (localDate === undefined) return;
        assertSamePairRow(id, await this.repository.findEntryIdForDay(userId, localDate));
      },
    });
  }

  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return this.repository.purgeTrashedBefore(cutoff);
  }
}
