import { palettes } from './palettes';
import type { Appearance, Theme } from './tokens';
import { fonts } from './typography';

export function createTheme(appearance: Appearance): Theme {
  return { name: 'recto', appearance, colors: palettes.recto[appearance], fonts };
}
