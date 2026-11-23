import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createTheme } from './create-theme';
import type { ThemeOptions } from './create-theme';
import type { Theme } from './tokens';

const ThemeContext = createContext<Theme>(createTheme({ appearance: 'light' }));

interface ThemeProviderProps extends ThemeOptions {
  children: ReactNode;
}

export function ThemeProvider({
  appearance,
  textScale,
  density,
  highContrast,
  readableFont,
  children,
}: ThemeProviderProps) {
  const theme = useMemo(
    () => createTheme({ appearance, textScale, density, highContrast, readableFont }),
    [appearance, textScale, density, highContrast, readableFont],
  );
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
