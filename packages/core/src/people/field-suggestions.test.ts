import { describe, expect, it } from 'vitest';
import {
  findNextSuggestion,
  isFieldFilled,
  resolveFieldSuggestions,
  toFieldKey,
  type FieldSuggestion,
} from './field-suggestions.js';

const suggestion = (key: string, sortOrder: number, extra: Partial<FieldSuggestion> = {}) => ({
  key,
  labelKey: `fieldSuggestions.${key}`,
  label: null,
  type: 'text' as const,
  sortOrder,
  active: true,
  createsEvent: false,
  userId: null,
  ...extra,
});

const defaults = [suggestion('pets', 6), suggestion('birthday', 1), suggestion('address', 7)];

describe('resolveFieldSuggestions (people and tags rule 12)', () => {
  it('orders suggestions for asking', () => {
    expect(resolveFieldSuggestions(defaults).map((s) => s.key)).toEqual([
      'birthday',
      'pets',
      'address',
    ]);
  });

  it("lets the user's row for a key replace the app default", () => {
    const resolved = resolveFieldSuggestions([
      suggestion('pets', 6, { userId: 'u1', active: false }),
      ...defaults,
    ]);
    expect(resolved.find((s) => s.key === 'pets')).toMatchObject({ userId: 'u1', active: false });
    expect(resolved).toHaveLength(3);
  });
});

describe('findNextSuggestion (rules 5, 8 and 9)', () => {
  const resolved = resolveFieldSuggestions(defaults);

  it('asks the first empty field', () => {
    expect(findNextSuggestion(resolved, {}, new Set())?.key).toBe('birthday');
    expect(findNextSuggestion(resolved, { birthday: '--12-25' }, new Set())?.key).toBe('pets');
  });

  it('does not ask a skipped field again in the same session, nor a switched off one', () => {
    const off = resolveFieldSuggestions([suggestion('pets', 6, { userId: 'u', active: false })]);
    expect(findNextSuggestion(resolved, {}, new Set(['birthday']))?.key).toBe('pets');
    expect(findNextSuggestion(off, {}, new Set())).toBeUndefined();
  });

  it('treats blank text and empty lists as empty', () => {
    expect(isFieldFilled('  ')).toBe(false);
    expect(isFieldFilled([])).toBe(false);
    expect(isFieldFilled(['cat'])).toBe(true);
    expect(isFieldFilled(undefined)).toBe(false);
  });
});

describe('toFieldKey', () => {
  it('turns a label into a key without accents or spaces', () => {
    expect(toFieldKey('Time do coração', new Set())).toBe('time_do_coracao');
  });

  it('keeps keys unique', () => {
    expect(toFieldKey('Pets', new Set(['pets']))).toBe('pets_2');
    expect(toFieldKey('!!!', new Set())).toBe('field');
  });
});
