import { formatDateParts } from './format-date-parts';

const TZ = 'America/Sao_Paulo';
const tuesday9am = new Date('2026-11-24T12:00:00.000Z');

describe('formatDateParts', () => {
  it('reads "terça • 24 de nov • 09:00" in Portuguese', () => {
    expect(formatDateParts(tuesday9am, { locale: 'pt-BR', timeZone: TZ, withTime: true })).toEqual([
      'terça',
      '24 de nov',
      '09:00',
    ]);
  });

  it('leaves the time out for all-day items', () => {
    expect(formatDateParts(tuesday9am, { locale: 'pt-BR', timeZone: TZ, withTime: false })).toEqual(
      ['terça', '24 de nov'],
    );
  });

  it('keeps English weekdays whole and drops the month dot', () => {
    const [weekday, day] = formatDateParts(tuesday9am, {
      locale: 'en',
      timeZone: TZ,
      withTime: false,
    });
    expect(weekday).toBe('Tuesday');
    expect(day).toBe('Nov 24');
  });
});
