import type { SchedulableEvent } from '@recto/core';
import type { EventOccurrenceRow, ReminderOffsetRow, SchedulableEventRow } from './queries';

/** Local rows to the shape `core` plans notifications from. */
export function toSchedulableEvents(
  events: readonly SchedulableEventRow[],
  reminders: readonly ReminderOffsetRow[],
  occurrences: readonly EventOccurrenceRow[],
): SchedulableEvent[] {
  return events.map((row) => ({
    id: row.id,
    noteId: row.note_id,
    collectionId: row.collection_id,
    // Glossary: a bill is a commitment in a collection whose default priority is Important.
    type: row.source === 'person_field' ? 'birthday' : row.is_bill === 1 ? 'bill' : 'commitment',
    isImportant: row.note_priority === 'high',
    schedule: { startsAt: row.starts_at, allDay: row.all_day === 1, rrule: row.rrule },
    travelMinutes: row.travel_minutes,
    nagUntilDone: row.nag_until_done === 1,
    offsets: reminders.filter((r) => r.event_id === row.id).map((r) => r.offset_minutes),
    records: occurrences
      .filter((record) => record.event_id === row.id)
      .map((record) => ({
        occursOn: record.occurs_on,
        doneAt: record.done_at,
        snoozedUntil: record.snoozed_until,
        skipped: record.skipped === 1,
      })),
    doneAt: row.done_at,
  }));
}
