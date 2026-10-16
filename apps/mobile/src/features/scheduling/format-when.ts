import type { When } from './repository';

/** "Fri, Oct 16, 3:00 PM" or "sex., 16 de out., 15:00", in the user's timezone. */
export function formatWhen({ startsAt, allDay }: When, locale: string, timeZone: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(allDay ? {} : { hour: 'numeric', minute: '2-digit' }),
    timeZone,
  }).format(startsAt);
}
