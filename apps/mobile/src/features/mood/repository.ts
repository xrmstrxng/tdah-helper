import { moodEntryRowSchema, type MoodValue } from '@recto/contracts';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';
import { MOOD_FOR_DAY_SQL, type MoodEntryRow } from './queries';

/**
 * Sets or clears the mood of a local day, reusing the day's row so there is only ever one
 * (mood rule 2). `undefined` clears it with a soft delete.
 */
export async function saveMood(
  db: CommonPowerSyncDatabase,
  localDate: string,
  value: MoodValue | undefined,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    const existing = await tx.getOptional<MoodEntryRow>(MOOD_FOR_DAY_SQL, [localDate]);
    if (value === undefined) {
      if (existing) {
        await tx.execute('UPDATE mood_entries SET deleted_at = ?, updated_at = ? WHERE id = ?', [
          at,
          at,
          existing.id,
        ]);
      }
      return;
    }
    const row = moodEntryRowSchema.parse({
      local_date: localDate,
      value,
      created_at: at,
      updated_at: at,
    });
    if (existing) {
      await tx.execute(
        'UPDATE mood_entries SET value = ?, deleted_at = NULL, updated_at = ? WHERE id = ?',
        [row.value, at, existing.id],
      );
      return;
    }
    await tx.execute(
      `INSERT INTO mood_entries (id, local_date, value, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [generateId(), row.local_date, row.value, at, at],
    );
  });
}
