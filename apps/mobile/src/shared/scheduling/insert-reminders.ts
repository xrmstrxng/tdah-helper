import type { LockContext } from '@powersync/common';
import { generateId } from '../ids/generate-id';

/**
 * A new event's reminders (reminders rule 2). Shared because notes and people both create
 * events: commitments from the scheduling feature, birthdays from person fields.
 */
export async function insertReminders(
  tx: LockContext,
  eventId: string,
  offsets: readonly number[],
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  for (const offset of offsets) {
    await tx.execute(
      'INSERT INTO reminders (id, event_id, offset_minutes, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [generateId(), eventId, offset, at, at],
    );
  }
}
