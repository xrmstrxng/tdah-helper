import type { CommonPowerSyncDatabase, LockContext } from '@powersync/common';
import { touchNote } from '../../shared/notes/touch-note';
import { attachPair } from '../../shared/sync/pair-rows';

export interface OccurrenceTarget {
  eventId: string;
  noteId: string | null;
  /** Local day, YYYY-MM-DD. */
  occursOn: string;
  isRepeating: boolean;
}

interface OccurrenceState {
  doneAt: string | null;
  snoozedUntil: string | null;
  skipped: boolean;
}

/**
 * Writes one occurrence's state and nothing else (scheduling rule 9), in the day's
 * `event_occurrences` row, reused if the day was marked before (rule 10). A one-off event
 * also keeps done on itself (rule 12); its snooze lives in the row like any other, which
 * this did not do until 2026-11-25, so Postpone on a one-off changed nothing.
 */
async function writeOccurrence(
  db: CommonPowerSyncDatabase,
  target: OccurrenceTarget,
  state: OccurrenceState,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx: LockContext) => {
    await attachPair(tx, 'event_occurrences', [target.eventId, target.occursOn], now);
    await tx.execute(
      `UPDATE event_occurrences SET done_at = ?, snoozed_until = ?, skipped = ?, updated_at = ?
       WHERE event_id = ? AND occurs_on = ?`,
      [
        state.doneAt,
        state.snoozedUntil,
        state.skipped ? 1 : 0,
        at,
        target.eventId,
        target.occursOn,
      ],
    );
    if (!target.isRepeating) {
      await tx.execute('UPDATE events SET done_at = ?, updated_at = ? WHERE id = ?', [
        state.doneAt,
        at,
        target.eventId,
      ]);
    }
    if (target.noteId) await touchNote(tx, target.noteId, now);
  });
}

/** Done, or Paid for a bill (reminders rule 6). */
export function markOccurrenceDone(
  db: CommonPowerSyncDatabase,
  target: OccurrenceTarget,
  now: Date,
) {
  return writeOccurrence(
    db,
    target,
    { doneAt: now.toISOString(), snoozedUntil: null, skipped: false },
    now,
  );
}

export function snoozeOccurrence(
  db: CommonPowerSyncDatabase,
  target: OccurrenceTarget,
  until: Date,
  now: Date,
) {
  return writeOccurrence(
    db,
    target,
    { doneAt: null, snoozedUntil: until.toISOString(), skipped: false },
    now,
  );
}

/** Skipping one keeps the series (rule 9). Only repeating events have something to skip. */
export function skipOccurrence(db: CommonPowerSyncDatabase, target: OccurrenceTarget, now: Date) {
  return writeOccurrence(db, target, { doneAt: null, snoozedUntil: null, skipped: true }, now);
}

/** Back to pending: an undo for done, skip or snooze. */
export function reopenOccurrence(db: CommonPowerSyncDatabase, target: OccurrenceTarget, now: Date) {
  return writeOccurrence(db, target, { doneAt: null, snoozedUntil: null, skipped: false }, now);
}
