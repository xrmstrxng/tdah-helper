import { Injectable } from '@nestjs/common';
import {
  notificationSettingsRowSchema,
  userPreferencesRowSchema,
  type SyncOperation,
} from '@recto/contracts';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { assertSamePairRow } from '../../shared/sync/assert-same-pair-row.js';
import { PreferencesRepository } from './preferences.repository.js';

@Injectable()
export class PreferencesService {
  constructor(private readonly repository: PreferencesRepository) {}

  /** One preferences row per user (preferences rule 1): devices reuse it. */
  applyPreferencesChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: userPreferencesRowSchema,
      repository: this.repository.preferences,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async (_values, id) => {
        assertSamePairRow(id, await this.repository.findPreferencesId(userId));
      },
    });
  }

  /** One settings row per user and notification type (preferences rule 2). */
  applyNotificationSettingsChange(
    userId: string,
    operation: SyncOperation,
    now: Date,
  ): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: notificationSettingsRowSchema,
      repository: this.repository.notificationSettings,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async ({ type }, id) => {
        if (type === undefined) return;
        assertSamePairRow(id, await this.repository.findSettingsId(userId, type));
      },
    });
  }
}
