import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createTheme } from './create-theme';
import type { Appearance, Theme } from './tokens';

const ThemeContext = createContext<Theme>(createTheme('light'));

interface ThemeProviderProps {
  appearance: Appearance;
  children: ReactNode;
}

export function ThemeProvider({ appearance, children }: ThemeProviderProps) {
  const theme = useMemo(() => createTheme(appearance), [appearance]);
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
