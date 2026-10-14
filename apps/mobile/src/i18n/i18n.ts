import { getLocales } from 'expo-localization';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';
import { FALLBACK_LOCALE, resolveLocale } from './resolve-locale';

export const resources = {
  en: { translation: en },
  'pt-BR': { translation: ptBR },
} as const;

// The preferences screen (Phase 5) adds a manual override; until then the device decides.
export function initI18n(): void {
  if (i18next.isInitialized) return;
  void i18next.use(initReactI18next).init({
    resources,
    lng: resolveLocale(getLocales().map((locale) => locale.languageTag)),
    fallbackLng: FALLBACK_LOCALE,
    interpolation: { escapeValue: false },
    initAsync: false,
  });
}
