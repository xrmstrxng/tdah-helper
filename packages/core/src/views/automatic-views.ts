// Automatic views (MVP scope, Organization) replace folders: lists computed from the notes.
// "With date" needs events and arrives in Phase 4.

export const automaticViews = ['this-week', 'about-people', 'lists', 'links'] as const;
export type AutomaticView = (typeof automaticViews)[number];

export function isAutomaticView(value: string): value is AutomaticView {
  return (automaticViews as readonly string[]).includes(value);
}

/** "This week" is a rolling window, so Monday morning is never empty. */
export const THIS_WEEK_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The earliest `last_touched_at` that still counts as this week. */
export function calculateThisWeekStart(now: Date): Date {
  return new Date(now.getTime() - THIS_WEEK_DAYS * DAY_MS);
}

const WEB_LINK_PATTERN = /\bhttps?:\/\/\S+|\bwww\.\S+\.\S+/i;

/** "Links" collects notes that keep a web address. */
export function containsWebLink(text: string): boolean {
  return WEB_LINK_PATTERN.test(text);
}
