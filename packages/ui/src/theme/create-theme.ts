import { moodScales } from './mood-scale';
import { highContrastPalettes, palettes } from './palettes';
import type { Appearance, Density, Theme } from './tokens';
import { fonts, readableFonts } from './typography';

export interface ThemeOptions {
  appearance: Appearance;
  // `| undefined` because the provider forwards its props as they come, set or not.
  textScale?: number | undefined;
  density?: Density | undefined;
  highContrast?: boolean | undefined;
  readableFont?: boolean | undefined;
  reduceMotion?: boolean | undefined;
}

export function createTheme({
  appearance,
  textScale = 1,
  density = 'comfortable',
  highContrast = false,
  readableFont = false,
  reduceMotion = false,
}: ThemeOptions): Theme {
  return {
    name: 'recto',
    appearance,
    colors: highContrast ? highContrastPalettes[appearance] : palettes.recto[appearance],
    fonts: readableFont ? readableFonts : fonts,
    textScale,
    density,
    highContrast,
    readableFont,
    reduceMotion,
    moodScale: moodScales[appearance],
  };
}
