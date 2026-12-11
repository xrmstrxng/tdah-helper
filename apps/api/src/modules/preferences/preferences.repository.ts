import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { ownedBy } from '../../shared/db/ownership.js';
import { notificationSettings, userPreferences } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import { createSyncedTableRepository } from '../../shared/sync/synced-table-repository.js';

/** The preferences module owns `user_preferences` and `notification_settings`. */
@Injectable()
export class PreferencesRepository {
  readonly preferences: SyncedRowRepository;
  readonly notificationSettings: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.preferences = createSyncedTableRepository(database.db, userPreferences);
    this.notificationSettings = createSyncedTableRepository(database.db, notificationSettings);
  }

  /** The user's preferences row, if any. */
  async findPreferencesId(userId: string): Promise<string | undefined> {
    const [row] = await this.database.db
      .select({ id: userPreferences.id })
      .from(userPreferences)
      .where(ownedBy(userPreferences, userId));
    return row?.id;
  }

  /** The user's settings row for one notification type, if any. */
  async findSettingsId(userId: string, type: string): Promise<string | undefined> {
    const [row] = await this.database.db
      .select({ id: notificationSettings.id })
      .from(notificationSettings)
      .where(and(ownedBy(notificationSettings, userId), eq(notificationSettings.type, type)));
    return row?.id;
  }
}
