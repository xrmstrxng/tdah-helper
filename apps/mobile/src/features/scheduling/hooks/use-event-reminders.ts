import { usePowerSync, useQuery } from '@powersync/react';
import { EVENT_REMINDERS_SQL, type EventRow, type ReminderRow } from '../queries';
import {
  addReminder,
  removeReminder,
  setEventTravel,
  setNagUntilDone,
  type Travel,
} from '../repository';

/** Offsets offered as one tap: at the time, 10 and 30 minutes, an hour, a day before. */
export const REMINDER_CHOICES = [0, 10, 30, 60, 1440] as const;

/** Travel minutes offered as one tap; none means leave at the start time. */
export const TRAVEL_CHOICES = [15, 30, 45, 60] as const;

/** An event's reminders, travel time and insistence (reminders rules 1, 4 and 5). */
export function useEventReminders(event: EventRow) {
  const db = usePowerSync();
  const reminders = useQuery<ReminderRow>(EVENT_REMINDERS_SQL, [event.id]);
  const byOffset = new Map(reminders.data.map((row) => [row.offset_minutes, row.id]));
  return {
    offsets: reminders.data.map((row) => row.offset_minutes),
    toggleOffset: (offset: number) => {
      const id = byOffset.get(offset);
      return id
        ? removeReminder(db, id, new Date())
        : addReminder(db, event.id, offset, new Date());
    },
    travel: { location: event.location, travelMinutes: event.travel_minutes },
    setTravel: (travel: Travel) => setEventTravel(db, event.id, travel, new Date()),
    isNagging: event.nag_until_done === 1,
    toggleNag: () => setNagUntilDone(db, event.id, event.nag_until_done !== 1, new Date()),
  };
}
