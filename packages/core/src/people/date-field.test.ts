import { describe, expect, it } from 'vitest';
import { parseDateInput } from './date-field.js';

describe('parseDateInput', () => {
  it('reads day first in pt-BR and month first in en', () => {
    expect(parseDateInput('25/12/1990', 'day-first')).toBe('1990-12-25');
    expect(parseDateInput('12/25/1990', 'month-first')).toBe('1990-12-25');
  });

  it('stores a birthday without a year as --MM-DD', () => {
    expect(parseDateInput('5-3', 'day-first')).toBe('--03-05');
    expect(parseDateInput('29/02', 'day-first')).toBe('--02-29');
  });

  it('refuses dates that do not exist', () => {
    expect(parseDateInput('31/04', 'day-first')).toBeUndefined();
    expect(parseDateInput('29/02/2023', 'day-first')).toBeUndefined();
    expect(parseDateInput('25/12/90', 'day-first')).toBeUndefined();
    expect(parseDateInput('next friday', 'day-first')).toBeUndefined();
  });

  it('accepts 29 February in a leap year', () => {
    expect(parseDateInput('29/02/2024', 'day-first')).toBe('2024-02-29');
  });
});
