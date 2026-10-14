import { palettes } from './palettes';
import type { Appearance, Theme } from './tokens';
import { minimalFonts } from './typography';

// Only the Minimal theme ships fonts until the theme picker exists (Phase 6).
export function createMinimalTheme(appearance: Appearance): Theme {
  return { name: 'minimal', appearance, colors: palettes.minimal[appearance], fonts: minimalFonts };
}
