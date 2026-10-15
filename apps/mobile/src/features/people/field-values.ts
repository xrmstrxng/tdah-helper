import type { FieldType } from '@echodump/contracts';
import { parseDateInput, type DateOrder } from '@echodump/core';

/** pt-BR writes the day first; English (US) the month. */
export function getDateOrder(language: string): DateOrder {
  return language.startsWith('en') ? 'month-first' : 'day-first';
}

/** Turns what the user typed into the stored value; undefined when it is not valid. */
export function parseFieldInput(type: FieldType, text: string, order: DateOrder): unknown {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;
  if (type === 'date') return parseDateInput(trimmed, order);
  if (type === 'number') {
    const value = Number(trimmed.replace(',', '.'));
    return Number.isFinite(value) ? value : undefined;
  }
  if (type === 'list') {
    const items = trimmed
      .split(/[\n,;]/)
      .map((item) => item.trim())
      .filter(Boolean);
    return items.length > 0 ? items : undefined;
  }
  return trimmed;
}

/** How a stored value reads on the person page. */
export function formatFieldValue(value: unknown, locale: string): string {
  if (Array.isArray(value)) return value.map(String).join(', ');
  if (typeof value === 'number') return new Intl.NumberFormat(locale).format(value);
  if (typeof value !== 'string') return '';
  const date = /^(\d{4}|-)-(\d{2})-(\d{2})$/.exec(value);
  if (!date) return value;
  const [, year, month, day] = date;
  const hasYear = year !== '-';
  // Noon UTC keeps the calendar day the same in every timezone.
  const instant = new Date(
    Date.UTC(hasYear ? Number(year) : 2000, Number(month) - 1, Number(day), 12),
  );
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    ...(hasYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(instant);
}

/** The text an edit field starts with, so editing shows the value as it was typed. */
export function toFieldInput(value: unknown, order: DateOrder): string {
  if (Array.isArray(value)) return value.map(String).join(', ');
  if (typeof value === 'number') return String(value);
  if (typeof value !== 'string') return '';
  const date = /^(\d{4}|-)-(\d{2})-(\d{2})$/.exec(value);
  if (!date) return value;
  const [, year, month, day] = date;
  const dayMonth =
    order === 'day-first' ? `${day ?? ''}/${month ?? ''}` : `${month ?? ''}/${day ?? ''}`;
  return year === '-' ? dayMonth : `${dayMonth}/${year ?? ''}`;
}
