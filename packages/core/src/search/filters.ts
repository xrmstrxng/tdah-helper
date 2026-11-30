import { addDays, compareLocalDates, toLocalDateTime } from '../scheduling/local-time.js';

// Search filters (notes and collections rule 43): narrow the notes by where they are, what
// their collections are tagged with, when they are for and whether that is done.

export const dayFilters = ['today', 'tomorrow', 'week', 'undated'] as const;
export type DayFilter = (typeof dayFilters)[number];

export const statusFilters = ['overdue', 'pending', 'done'] as const;
export type StatusFilter = (typeof statusFilters)[number];

/**
 * Where the note is: any of these collections, or any page of these profile models ("all
 * people"). The two lists are one "or" ("Léo or Lisboa"); the other filters are "and".
 */
export interface NoteFilters {
  collectionIds?: readonly string[];
  profileModels?: readonly string[];
  /** One of the note's collections carries any of these tags (tags are on collections). */
  tagIds?: readonly string[];
  /** The note's date, in the user's local days: any of these. */
  days?: readonly DayFilter[];
  /** Done, still ahead or already past: any of these. Undated notes match none. */
  statuses?: readonly StatusFilter[];
  /** Any of these star counts (rule 45). Unrated notes match none. */
  ratings?: readonly number[];
}

export interface FilterableNote {
  id: string;
  /** The collections holding the note, and their parents (a section counts for its profile). */
  collectionIds: readonly string[];
  /** The models of those collections (`person`, `place`, `notes`...). */
  collectionModels: readonly string[];
  tagIds: readonly string[];
  /** The note's first live event, if any. */
  startsAt: Date | null;
  /** An all-day date is overdue from the next local day only (scheduling rule 32). */
  allDay: boolean;
  doneAt: Date | null;
  /** 1 to 5 stars, or null. */
  rating: number | null;
}

const some = (list: readonly unknown[] | undefined) => list !== undefined && list.length > 0;

export function hasAnyFilter(filters: NoteFilters): boolean {
  return (
    some(filters.collectionIds) ||
    some(filters.profileModels) ||
    some(filters.tagIds) ||
    some(filters.days) ||
    some(filters.statuses) ||
    some(filters.ratings)
  );
}

function matchesWhere(note: FilterableNote, filters: NoteFilters): boolean {
  const { collectionIds = [], profileModels = [] } = filters;
  if (collectionIds.length === 0 && profileModels.length === 0) return true;
  return (
    collectionIds.some((id) => note.collectionIds.includes(id)) ||
    profileModels.some((model) => note.collectionModels.includes(model))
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

function isLate(note: FilterableNote, startsAt: Date, now: Date, timeZone: string): boolean {
  if (!note.allDay) return startsAt < now;
  return compareLocalDates(toLocalDateTime(startsAt, timeZone), toLocalDateTime(now, timeZone)) < 0;
}

function matchesStatus(
  note: FilterableNote,
  status: StatusFilter,
  now: Date,
  timeZone: string,
): boolean {
  if (note.startsAt === null) return false;
  if (status === 'done') return note.doneAt !== null;
  if (note.doneAt !== null) return false;
  const late = isLate(note, note.startsAt, now, timeZone);
  return status === 'overdue' ? late : !late;
}

/** Every dimension set must hold; an empty filter set matches every note. */
export function matchesFilters(
  note: FilterableNote,
  filters: NoteFilters,
  options: { now: Date; timeZone: string },
): boolean {
  const { tagIds = [], days = [], statuses = [], ratings = [] } = filters;
  if (!matchesWhere(note, filters)) return false;
  if (ratings.length > 0 && (note.rating === null || !ratings.includes(note.rating))) return false;
  if (tagIds.length > 0 && !tagIds.some((id) => note.tagIds.includes(id))) return false;
  if (
    days.length > 0 &&
    !days.some((day) => matchesDay(note, day, options.now, options.timeZone))
  ) {
    return false;
  }
  if (
    statuses.length > 0 &&
    !statuses.some((status) => matchesStatus(note, status, options.now, options.timeZone))
  ) {
    return false;
  }
  return true;
}
