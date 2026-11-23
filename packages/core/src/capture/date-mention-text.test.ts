import { describe, expect, it } from 'vitest';
import { removeDateMention } from './date-mention-text.js';

describe('removeDateMention (scheduling rule 28)', () => {
  it('keeps only what the note is about', () => {
    expect(removeDateMention('viajar amanhã 10h', 'amanhã 10h')).toBe('Viajar');
    expect(removeDateMention('Consulta médica amanhã às 9h', 'amanhã às 9h')).toBe(
      'Consulta médica',
    );
  });

  it('drops a joining word left before the date', () => {
    expect(removeDateMention('dentista na sexta 15h', 'sexta 15h')).toBe('Dentista');
    expect(removeDateMention('call mom on friday 3pm', 'friday 3pm')).toBe('Call mom');
  });

  it('keeps text after the date and other lines', () => {
    expect(removeDateMention('amanhã 9h levar exames', 'amanhã 9h')).toBe('Levar exames');
    expect(removeDateMention('reunião amanhã 9h\n• pauta', 'amanhã 9h')).toBe('Reunião\n• pauta');
  });

  it('leaves the text alone when only the date was typed or the words are missing', () => {
    expect(removeDateMention('amanhã 9h', 'amanhã 9h')).toBe('amanhã 9h');
    expect(removeDateMention('viajar', 'amanhã')).toBe('viajar');
  });
});
