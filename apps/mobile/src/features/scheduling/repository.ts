import { eventRowSchema } from '@recto/contracts';
import type { CommonPowerSyncDatabase, LockContext } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';
import { loadDefaultOffsets } from '../../shared/preferences/plan-options';
import { insertReminders } from '../../shared/scheduling/insert-reminders';
import { touchNote } from '../../shared/notes/touch-note';

export interface When {
  startsAt: Date;
  allDay: boolean;
}

/** A note event; `later` means the app picked the day (scheduling rule 25). */
export interface NoteEventInput extends When {
  source?: 'note' | 'later';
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
  when: NoteEventInput,
  now: Date,
): Promise<string> {
  const at = now.toISOString();
  const row = eventRowSchema.parse({
    note_id: noteId,
    source: when.source ?? 'note',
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
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
      [id, row.note_id, row.source, row.starts_at, row.all_day ? 1 : 0, at, at],
    );
    await insertReminders(tx, id, await loadDefaultOffsets(tx, 'commitment'), now);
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

export interface Travel {
  location: string | null;
  /** Minutes to get there; the time to leave is the start minus this (reminders rule 4). */
  travelMinutes: number | null;
}

export async function setEventTravel(
  db: CommonPowerSyncDatabase,
  eventId: string,
  travel: Travel,
  now: Date,
): Promise<void> {
  const row = eventRowSchema
    .pick({ location: true, travel_minutes: true })
    .parse({ location: travel.location?.trim() || null, travel_minutes: travel.travelMinutes });
  await db.writeTransaction(async (tx) => {
    await tx.execute(
      'UPDATE events SET location = ?, travel_minutes = ?, updated_at = ? WHERE id = ?',
      [row.location, row.travel_minutes, now.toISOString(), eventId],
    );
    await touchEventNote(tx, eventId, now);
  });
}

/** Reminders rule 5: keep notifying until the occurrence is done, snoozed or skipped. */
export async function setNagUntilDone(
  db: CommonPowerSyncDatabase,
  eventId: string,
  nag: boolean,
  now: Date,
): Promise<void> {
  await db.execute('UPDATE events SET nag_until_done = ?, updated_at = ? WHERE id = ?', [
    nag ? 1 : 0,
    now.toISOString(),
    eventId,
  ]);
}

/** Adds a reminder at this offset, bringing back one removed earlier instead of a copy. */
export async function addReminder(
  db: CommonPowerSyncDatabase,
  eventId: string,
  offsetMinutes: number,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    const removed = await tx.getOptional<{ id: string }>(
      'SELECT id FROM reminders WHERE event_id = ? AND offset_minutes = ? LIMIT 1',
      [eventId, offsetMinutes],
    );
    if (removed) {
      await tx.execute('UPDATE reminders SET deleted_at = NULL, updated_at = ? WHERE id = ?', [
        now.toISOString(),
        removed.id,
      ]);
    } else {
      await insertReminders(tx, eventId, [offsetMinutes], now);
    }
  });
}

export async function removeReminder(db: CommonPowerSyncDatabase, reminderId: string, now: Date) {
  const at = now.toISOString();
  await db.execute('UPDATE reminders SET deleted_at = ?, updated_at = ? WHERE id = ?', [
    at,
    at,
    reminderId,
  ]);
}
