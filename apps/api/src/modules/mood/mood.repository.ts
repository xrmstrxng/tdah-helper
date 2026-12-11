import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { ownedBy } from '../../shared/db/ownership.js';
import { moodEntries } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

/** The mood module owns `mood_entries`. */
@Injectable()
export class MoodRepository {
  readonly entries: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.entries = createSyncedTableRepository(database.db, moodEntries);
  }

  /** The user's row for that day, live or cleared. */
  async findEntryIdForDay(userId: string, localDate: string): Promise<string | undefined> {
    const [row] = await this.database.db
      .select({ id: moodEntries.id })
      .from(moodEntries)
      .where(and(ownedBy(moodEntries, userId), eq(moodEntries.localDate, localDate)));
    return row?.id;
  }

  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return purgeDeletedBefore(this.database.db, moodEntries, cutoff);
  }
}
