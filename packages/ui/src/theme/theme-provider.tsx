import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createMinimalTheme } from './create-theme';
import type { Appearance, Theme } from './tokens';

const ThemeContext = createContext<Theme>(createMinimalTheme('light'));

interface ThemeProviderProps {
  appearance: Appearance;
  children: ReactNode;
}

export function ThemeProvider({ appearance, children }: ThemeProviderProps) {
  const theme = useMemo(() => createMinimalTheme(appearance), [appearance]);
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
