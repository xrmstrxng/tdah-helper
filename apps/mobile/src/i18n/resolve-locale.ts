export const supportedLocales = ['en', 'pt-BR'] as const;
export type SupportedLocale = (typeof supportedLocales)[number];

export const FALLBACK_LOCALE: SupportedLocale = 'en';

/**
 * Picks the first device language the app supports. Any Portuguese variant uses pt-BR,
 * the only Portuguese translation so far.
 */
export function resolveLocale(deviceLanguageTags: readonly string[]): SupportedLocale {
  for (const tag of deviceLanguageTags) {
    const language = tag.toLowerCase().split('-')[0];
    if (language === 'pt') return 'pt-BR';
    if (language === 'en') return 'en';
  }
  return FALLBACK_LOCALE;
}
