import { describe, expect, it } from 'vitest';
import { atTimeOfDay, parseDateMention, parseTypedTime, type DateLocale } from './parse-date.js';

const TZ = 'America/Sao_Paulo';
// Wednesday 2026-10-14, 10:00 in São Paulo.
const NOW = new Date('2026-10-14T13:00:00.000Z');
const parse = (text: string, locale: DateLocale = 'pt-BR', now = NOW) =>
  parseDateMention(text, { locale, now, timeZone: TZ });
const at = (text: string, locale?: DateLocale) => parse(text, locale)?.startsAt.toISOString();

describe('parseDateMention (scheduling rule 3, Phase 4 acceptance)', () => {
  it('reads "sexta 15h" and "friday 3pm" as this Friday 15:00 local time', () => {
    expect(at('Dentista sexta 15h')).toBe('2026-10-16T18:00:00.000Z');
    expect(at('Dentist friday 3pm', 'en')).toBe('2026-10-16T18:00:00.000Z');
  });

  it('reports the words it read, as typed', () => {
    expect(parse('Dentista sexta-feira às 15h30')?.text).toBe('sexta-feira às 15h30');
  });

  it('reads today, tomorrow and amanhã, with or without accents', () => {
    expect(at('amanhã 9h')).toBe('2026-10-15T12:00:00.000Z');
    expect(at('amanha 9h')).toBe('2026-10-15T12:00:00.000Z');
    expect(at('tomorrow at 9:30', 'en')).toBe('2026-10-15T12:30:00.000Z');
  });

  it('makes a day without a time an all-day date', () => {
    const mention = parse('pagar conta 20/10');
    expect(mention?.allDay).toBe(true);
    expect(mention?.startsAt.toISOString()).toBe('2026-10-20T03:00:00.000Z');
  });

  it('reads numeric dates in the order the language writes them', () => {
    expect(at('10/20 2pm', 'en')).toBe('2026-10-20T17:00:00.000Z');
    expect(at('05/01')).toBe('2027-01-05T03:00:00.000Z');
  });

  it('reads a day with its month name, with a weekday or a year around it', () => {
    expect(at('testar app 2 de dezembro')).toBe('2026-12-02T03:00:00.000Z');
    expect(parse('testar app quarta, 2 de dezembro 15h')?.text).toBe('quarta, 2 de dezembro 15h');
    expect(at('quarta, 2 de dezembro 15h')).toBe('2026-12-02T18:00:00.000Z');
    expect(at('2 de dezembro de 2027')).toBe('2027-12-02T03:00:00.000Z');
    expect(at('5 de janeiro')).toBe('2027-01-05T03:00:00.000Z');
    expect(at('dentist December 2nd 2pm', 'en')).toBe('2026-12-02T17:00:00.000Z');
    expect(at('dentist 2 dec', 'en')).toBe('2026-12-02T03:00:00.000Z');
    expect(at('check out 3 boxes')).toBeUndefined();
    expect(at('check out 3 boxes', 'en')).toBeUndefined();
  });

  it('moves a time already past today to tomorrow, and this weekday to next week', () => {
    expect(at('8h')).toBe('2026-10-15T11:00:00.000Z');
    expect(at('quarta 8h')).toBe('2026-10-21T11:00:00.000Z');
    expect(at('quarta 18h')).toBe('2026-10-14T21:00:00.000Z');
  });

  it('understands next week', () => {
    expect(at('quarta que vem')).toBe('2026-10-21T03:00:00.000Z');
    expect(at('next wednesday', 'en')).toBe('2026-10-21T03:00:00.000Z');
  });

  it('finds nothing in text without a date', () => {
    expect(parse('comprar pão')).toBeUndefined();
    expect(parse('25 graus lá fora')).toBeUndefined();
  });
  it('puts a typed time on a day already picked, and leaves it all-day otherwise (rule 31)', () => {
    const day = parse('amanha');
    expect(day?.allDay).toBe(true);
    const dayStart = day?.startsAt ?? new Date(0);
    expect(parseTypedTime('15h')).toEqual({ hour: 15, minute: 0 });
    expect(parseTypedTime('9:30')).toEqual({ hour: 9, minute: 30 });
    expect(parseTypedTime('3pm')).toEqual({ hour: 15, minute: 0 });
    expect(parseTypedTime('logo')).toBeUndefined();
    expect(atTimeOfDay(dayStart, { hour: 15, minute: 0 }, TZ).toISOString()).toBe(
      '2026-10-15T18:00:00.000Z',
    );
  });
});
