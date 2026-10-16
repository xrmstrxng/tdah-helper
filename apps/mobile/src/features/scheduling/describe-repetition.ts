import type { RecurrenceRule } from '@echodump/core';
import type { TFunction } from 'i18next';

/** A weekday's name in the app's language: 0 is Sunday. 2023-01-01 was a Sunday. */
export function getWeekdayName(weekday: number, locale: string, width: 'long' | 'short'): string {
  return new Intl.DateTimeFormat(locale, { weekday: width, timeZone: 'UTC' }).format(
    new Date(Date.UTC(2023, 0, 1 + weekday)),
  );
}

function describeEnd(rule: RecurrenceRule, t: TFunction, locale: string): string {
  if (rule.count !== undefined) return t('repeat.endCount', { count: rule.count });
  if (!rule.until) return '';
  const { year, month, day } = rule.until;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
  return t('repeat.endUntil', { date });
}

function describeMonthly(rule: RecurrenceRule, t: TFunction, locale: string): string {
  if (rule.weekdayPosition) {
    const { position, weekday } = rule.weekdayPosition;
    const name = getWeekdayName(weekday, locale, 'long');
    return position === -1
      ? t('repeat.monthlyLastWeekday', { count: rule.interval, weekday: name })
      : t('repeat.monthlyNthWeekday', { count: rule.interval, position, weekday: name });
  }
  return t('repeat.monthlyDay', { count: rule.interval, day: rule.monthDay ?? 1 });
}

/** "Every 2 weeks on Mon, Wed, until Dec 31, 2027", in the app's language. */
export function describeRepetition(rule: RecurrenceRule, t: TFunction, locale: string): string {
  let base: string;
  if (rule.frequency === 'daily') base = t('repeat.daily', { count: rule.interval });
  else if (rule.frequency === 'weekly') {
    const days = rule.weekdays.map((day) => getWeekdayName(day, locale, 'short')).join(', ');
    base = days
      ? t('repeat.weeklyOn', { count: rule.interval, days })
      : t('repeat.weekly', { count: rule.interval });
  } else if (rule.frequency === 'monthly') base = describeMonthly(rule, t, locale);
  else base = t('repeat.yearly', { count: rule.interval });
  const end = describeEnd(rule, t, locale);
  return end ? `${base}, ${end}` : base;
}
