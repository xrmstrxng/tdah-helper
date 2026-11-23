import { moodScales } from './mood-scale';
import { palettes } from './palettes';
import type { Appearance, Density, Theme } from './tokens';
import { fonts } from './typography';

export interface ThemeOptions {
  appearance: Appearance;
  textScale?: number;
  density?: Density;
}

export function createTheme({
  appearance,
  textScale = 1,
  density = 'comfortable',
}: ThemeOptions): Theme {
  return {
    name: 'recto',
    appearance,
    colors: palettes.recto[appearance],
    fonts,
    textScale,
    density,
    moodScale: moodScales[appearance],
  };
}
