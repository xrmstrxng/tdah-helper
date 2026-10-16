import { eventRowSchema } from '@echodump/contracts';
import type { CommonPowerSyncDatabase, LockContext } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';
import { touchNote } from '../../shared/notes/touch-note';

export interface When {
  startsAt: Date;
  allDay: boolean;
}

/** Changing a note's event touches the note (auto-archive rule 1). */
async function touchEventNote(tx: LockContext, eventId: string, now: Date): Promise<void> {
  const event = await tx.getOptional<{ note_id: string | null }>(
    'SELECT note_id FROM events WHERE id = ?',
    [eventId],
  );
  if (event?.note_id) await touchNote(tx, event.note_id, now);
}

/** Makes the note a commitment (scheduling rule 1). Returns the event's ID. */
export async function createNoteEvent(
  db: CommonPowerSyncDatabase,
  noteId: string,
  when: When,
  now: Date,
): Promise<string> {
  const at = now.toISOString();
  const row = eventRowSchema.parse({
    note_id: noteId,
    starts_at: when.startsAt.toISOString(),
    all_day: when.allDay,
    created_at: at,
    updated_at: at,
  });
  const id = generateId();
  await db.writeTransaction(async (tx) => {
    await tx.execute(
      `INSERT INTO events (id, note_id, source, starts_at, all_day, nag_until_done, created_at,
         updated_at)
       VALUES (?, ?, 'note', ?, ?, 0, ?, ?)`,
      [id, row.note_id, row.starts_at, row.all_day ? 1 : 0, at, at],
    );
    await touchNote(tx, noteId, now);
  });
  return id;
}

export async function changeEventDate(
  db: CommonPowerSyncDatabase,
  eventId: string,
  when: When,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE events SET starts_at = ?, all_day = ?, updated_at = ? WHERE id = ?', [
      when.startsAt.toISOString(),
      when.allDay ? 1 : 0,
      now.toISOString(),
      eventId,
    ]);
    await touchEventNote(tx, eventId, now);
  });
}

/** The note stays; it just stops being a commitment. */
export async function removeEvent(db: CommonPowerSyncDatabase, eventId: string, now: Date) {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE events SET deleted_at = ?, updated_at = ? WHERE id = ?', [
      at,
      at,
      eventId,
    ]);
    await touchEventNote(tx, eventId, now);
  });
}

/** Sets or removes the repetition (scheduling rules 5 and 6). `rrule` comes from `core`. */
export async function setEventRepetition(
  db: CommonPowerSyncDatabase,
  eventId: string,
  rrule: string | null,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE events SET rrule = ?, updated_at = ? WHERE id = ?', [
      rrule,
      now.toISOString(),
      eventId,
    ]);
    await touchEventNote(tx, eventId, now);
  });
}
