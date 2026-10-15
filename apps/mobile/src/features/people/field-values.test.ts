import { formatFieldValue, parseFieldInput, toFieldInput } from './field-values';

describe('person field values', () => {
  it('reads dates in the order the language writes them', () => {
    expect(parseFieldInput('date', '25/12', 'day-first')).toBe('--12-25');
    expect(parseFieldInput('date', '12/25/1990', 'month-first')).toBe('1990-12-25');
    expect(parseFieldInput('date', '31/02', 'day-first')).toBeUndefined();
  });

  it('splits lists on commas or new lines and drops blanks', () => {
    expect(parseFieldInput('list', 'cat, dog,\n fish ,', 'day-first')).toEqual([
      'cat',
      'dog',
      'fish',
    ]);
  });

  it('treats blank input as nothing to save', () => {
    expect(parseFieldInput('text', '   ', 'day-first')).toBeUndefined();
  });

  it('shows a birthday without a year as day and month only', () => {
    expect(formatFieldValue('--12-25', 'en')).toBe('December 25');
    expect(formatFieldValue('1990-12-25', 'pt-BR')).toBe('25 de dezembro de 1990');
  });

  it('puts a stored date back the way it is typed for editing', () => {
    expect(toFieldInput('--03-05', 'day-first')).toBe('05/03');
    expect(toFieldInput('1990-12-25', 'month-first')).toBe('12/25/1990');
    expect(toFieldInput(['cat', 'dog'], 'day-first')).toBe('cat, dog');
  });
});
