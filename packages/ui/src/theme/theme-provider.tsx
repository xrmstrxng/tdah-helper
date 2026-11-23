import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createTheme } from './create-theme';
import type { Appearance, Density, Theme } from './tokens';

const ThemeContext = createContext<Theme>(createTheme({ appearance: 'light' }));

interface ThemeProviderProps {
  appearance: Appearance;
  textScale?: number;
  density?: Density;
  children: ReactNode;
}

export function ThemeProvider({ appearance, textScale, density, children }: ThemeProviderProps) {
  const theme = useMemo(
    () => createTheme({ appearance, textScale, density }),
    [appearance, textScale, density],
  );
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
