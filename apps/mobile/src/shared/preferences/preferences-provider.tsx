import type { TextSize } from '@recto/contracts';
import { ThemeProvider } from '@recto/ui';
import i18next from 'i18next';
import { useEffect, type ReactNode } from 'react';
import { getDeviceLocale } from '../../i18n/i18n';
import { useReduceMotion } from '../motion/use-reduce-motion';
import { useAppearance } from '../theme/use-appearance';
import { usePreferences } from './use-preferences';

const textScales: Record<TextSize, number> = { small: 0.9, default: 1, large: 1.15 };

/** Applies the user's appearance, text size, density and language to everything inside. */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const system = useAppearance();
  const { preferences } = usePreferences();
  const locale = preferences.locale ?? getDeviceLocale();
  const reduceMotion = useReduceMotion(preferences.reduce_motion);

  useEffect(() => {
    if (i18next.language !== locale) void i18next.changeLanguage(locale);
  }, [locale]);

  return (
    <ThemeProvider
      appearance={preferences.appearance === 'auto' ? system : preferences.appearance}
      textScale={textScales[preferences.text_size]}
      density={preferences.density}
      highContrast={preferences.high_contrast}
      readableFont={preferences.readable_font}
      reduceMotion={reduceMotion}
    >
      {children}
    </ThemeProvider>
  );
}
