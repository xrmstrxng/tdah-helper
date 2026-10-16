import type { Frequency, RecurrenceRule, WeekdayPosition } from '@echodump/core';
import type { RepetitionEnd } from './components/custom-repetition-end';

export interface CustomRuleInput {
  frequency: Frequency;
  /** As typed: "2" means every 2 units. */
  intervalText: string;
  weekdays: number[];
  /** Monthly by weekday position instead of the day number. */
  byWeekday: boolean;
  /** Taken from the event's first day. */
  start: { monthDay: number; weekdayPosition: WeekdayPosition };
  end: RepetitionEnd;
}

const MAX_INTERVAL = 99;

/** The rule the custom form describes, or undefined while it is not complete. */
export function buildCustomRule(input: CustomRuleInput): RecurrenceRule | undefined {
  const interval = Number(input.intervalText);
  if (!Number.isInteger(interval) || interval < 1 || interval > MAX_INTERVAL) return undefined;
  if (input.frequency === 'weekly' && input.weekdays.length === 0) return undefined;
  const rule: RecurrenceRule = {
    frequency: input.frequency,
    interval,
    weekdays: input.frequency === 'weekly' ? input.weekdays : [],
  };
  if (input.frequency === 'monthly') {
    if (input.byWeekday) rule.weekdayPosition = input.start.weekdayPosition;
    else rule.monthDay = input.start.monthDay;
  }
  if (input.end.until) rule.until = input.end.until;
  if (input.end.count) rule.count = input.end.count;
  return rule;
}
