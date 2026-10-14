import { resolveLocale } from './resolve-locale';

describe('resolveLocale', () => {
  it('maps any Portuguese variant to pt-BR', () => {
    expect(resolveLocale(['pt-BR'])).toBe('pt-BR');
    expect(resolveLocale(['pt-PT'])).toBe('pt-BR');
  });

  it('uses the first supported language in device order', () => {
    expect(resolveLocale(['fr-FR', 'en-US', 'pt-BR'])).toBe('en');
  });

  it('falls back to English', () => {
    expect(resolveLocale(['ja-JP'])).toBe('en');
    expect(resolveLocale([])).toBe('en');
  });
});
