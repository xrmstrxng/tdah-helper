/** The pieces of a date line, shown with accent dots between them: "terça • 24 de nov • 09:00". */
export function formatDateParts(
  date: Date,
  options: { locale: string; timeZone?: string; withTime: boolean },
): string[] {
  const { locale, timeZone, withTime } = options;
  const zone = timeZone ? { timeZone } : {};
  // "terça-feira" reads as "terça"; English weekdays stay whole.
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long', ...zone })
    .format(date)
    .replace(/-feira$/, '');
  // Abbreviated months lose their dot: "24 de nov", "Nov 24".
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', ...zone })
    .format(date)
    .replace(/\./g, '');
  if (!withTime) return [weekday, day];
  const time = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    ...zone,
  }).format(date);
  return [weekday, day, time];
}
