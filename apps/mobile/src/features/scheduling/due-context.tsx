import { usePowerSync } from '@powersync/react';
import { createContext, useContext, type ReactNode } from 'react';
import { useToday, type TodayItem } from './hooks/use-today';
import type { PostponeOutcome } from './postpone-occurrence';
import type { When } from './repository';
import { rescheduleEvent, type RescheduleOutcome } from './reschedule-event';

export interface DueActions {
  timeZone: string;
  /** The note's open occurrence that is due today or overdue, if there is one. */
  itemFor: (noteId: string) => TodayItem | undefined;
  markDone: (item: TodayItem) => Promise<void>;
  postpone: (item: TodayItem, when: When) => Promise<PostponeOutcome>;
  reschedule: (item: TodayItem, when: When) => Promise<RescheduleOutcome>;
}

const DueContext = createContext<DueActions | undefined>(undefined);

/**
 * What is due, by note, for lists outside this feature (Home's recent notes, rule 29). One
 * agenda for the whole list instead of one per row.
 */
export function DueProvider({ children }: { children: ReactNode }) {
  const db = usePowerSync();
  const today = useToday();
  const byNote = new Map<string, TodayItem>();
  for (const item of [...today.overdue, ...today.today]) {
    if (item.status !== 'pending' || !item.noteId || byNote.has(item.noteId)) continue;
    byNote.set(item.noteId, item);
  }
  const value: DueActions = {
    timeZone: today.timeZone,
    itemFor: (noteId) => byNote.get(noteId),
    markDone: (item) => today.markDone(item),
    postpone: (item, when) => today.postpone(item, when),
    reschedule: (item, when) =>
      rescheduleEvent(db, { eventId: item.eventId, item, pick: when, timeZone: today.timeZone }),
  };
  return <DueContext.Provider value={value}>{children}</DueContext.Provider>;
}

/** Undefined outside a `DueProvider`: lists without one show no flags. */
export function useDue(): DueActions | undefined {
  return useContext(DueContext);
}
