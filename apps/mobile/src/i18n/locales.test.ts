import { errorCatalog } from '@echodump/contracts';
import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';

function listKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    listKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('locale files', () => {
  it('have the same keys in English and Brazilian Portuguese', () => {
    expect(listKeys(ptBR).sort()).toEqual(listKeys(en).sort());
  });

  it('translate every error code in the catalog', () => {
    for (const { i18nKey } of Object.values(errorCatalog)) {
      expect(en.errors).toHaveProperty(i18nKey);
      expect(ptBR.errors).toHaveProperty(i18nKey);
    }
  });

  it('have no empty strings', () => {
    for (const locale of [en, ptBR]) {
      const empty = listKeys(locale).filter((key) => {
        const text = key
          .split('.')
          .reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], locale);
        return text === '';
      });
      expect(empty).toEqual([]);
    }
  });
});
