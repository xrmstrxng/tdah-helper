import { addDays, compareLocalDates, toLocalDateTime } from '../scheduling/local-time.js';

// Search filters (notes and collections rule 43): narrow the notes by where they are, what
// their collections are tagged with, when they are for and whether that is done.

export const dayFilters = ['today', 'tomorrow', 'week', 'undated'] as const;
export type DayFilter = (typeof dayFilters)[number];

export const statusFilters = ['overdue', 'pending', 'done'] as const;
export type StatusFilter = (typeof statusFilters)[number];

export interface NoteFilters {
  /** The note is on the page of some profile of this model: "People", "Places" (rule 43). */
  profileModel?: string | undefined;
  /** Every one of these collections holds the note (a person and a place, for example). */
  collectionIds?: readonly string[];
  /** One of the note's collections carries this tag (tags are on collections, not notes). */
  tagId?: string | undefined;
  /** The note's date, in the user's local days. */
  day?: DayFilter | undefined;
  /** Whether the note's date is done, still ahead or already past. Undated notes match none. */
  status?: StatusFilter | undefined;
}

export interface FilterableNote {
  id: string;
  collectionIds: readonly string[];
  /** The models of those collections (`person`, `place`, `notes`...). */
  collectionModels: readonly string[];
  tagIds: readonly string[];
  /** The note's first live event, if any. */
  startsAt: Date | null;
  doneAt: Date | null;
}

export function hasAnyFilter(filters: NoteFilters): boolean {
  return Boolean(
    (filters.collectionIds && filters.collectionIds.length > 0) ||
    filters.profileModel ||
    filters.tagId ||
    filters.day ||
    filters.status,
  );
}

function matchesDay(note: FilterableNote, day: DayFilter, now: Date, timeZone: string): boolean {
  if (day === 'undated') return note.startsAt === null;
  if (note.startsAt === null) return false;
  const today = toLocalDateTime(now, timeZone);
  const date = toLocalDateTime(note.startsAt, timeZone);
  if (day === 'today') return compareLocalDates(date, today) === 0;
  if (day === 'tomorrow') return compareLocalDates(date, addDays(today, 1)) === 0;
  return compareLocalDates(date, today) >= 0 && compareLocalDates(date, addDays(today, 7)) <= 0;
}

function matchesStatus(note: FilterableNote, status: StatusFilter, now: Date): boolean {
  if (note.startsAt === null) return false;
  if (status === 'done') return note.doneAt !== null;
  if (note.doneAt !== null) return false;
  return status === 'overdue' ? note.startsAt < now : note.startsAt >= now;
}

/** Every filter set must hold; an empty filter set matches every note. */
export function matchesFilters(
  note: FilterableNote,
  filters: NoteFilters,
  options: { now: Date; timeZone: string },
): boolean {
  const { profileModel, collectionIds = [], tagId, day, status } = filters;
  if (profileModel !== undefined && !note.collectionModels.includes(profileModel)) return false;
  if (!collectionIds.every((id) => note.collectionIds.includes(id))) return false;
  if (tagId !== undefined && !note.tagIds.includes(tagId)) return false;
  if (day !== undefined && !matchesDay(note, day, options.now, options.timeZone)) return false;
  if (status !== undefined && !matchesStatus(note, status, options.now)) return false;
  return true;
}
