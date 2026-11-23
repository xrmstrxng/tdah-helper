import { moodScales } from './mood-scale';
import { highContrastPalettes, palettes } from './palettes';
import type { Appearance, Density, Theme } from './tokens';
import { fonts } from './typography';

export interface ThemeOptions {
  appearance: Appearance;
  textScale?: number;
  density?: Density;
  highContrast?: boolean;
}

export function createTheme({
  appearance,
  textScale = 1,
  density = 'comfortable',
  highContrast = false,
}: ThemeOptions): Theme {
  return {
    name: 'recto',
    appearance,
    colors: highContrast ? highContrastPalettes[appearance] : palettes.recto[appearance],
    fonts,
    textScale,
    density,
    highContrast,
    moodScale: moodScales[appearance],
  };
}
