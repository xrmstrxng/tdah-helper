import { describe, expect, it } from 'vitest';
import {
  WCAG_AAA_TEXT_RATIO,
  WCAG_AA_TEXT_RATIO,
  calculateContrastRatio,
  textColorPairs,
} from './contrast';
import { highContrastPalettes, palettes } from './palettes';
import { appearances, themeNames } from './tokens';

describe('calculateContrastRatio', () => {
  it('matches the WCAG extremes', () => {
    expect(calculateContrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(calculateContrastRatio('#777777', '#777777')).toBeCloseTo(1);
  });

  it('rejects colors that are not #RRGGBB', () => {
    expect(() => calculateContrastRatio('red', '#FFFFFF')).toThrow(RangeError);
  });
});

describe.each(themeNames)('theme %s', (themeName) => {
  describe.each(appearances)('%s appearance', (appearance) => {
    const colors = palettes[themeName][appearance];

    it.each(textColorPairs)('%s on %s reaches WCAG AA', (foreground, background) => {
      const ratio = calculateContrastRatio(colors[foreground], colors[background]);
      expect(ratio).toBeGreaterThanOrEqual(WCAG_AA_TEXT_RATIO);
    });
  });
});

describe.each(appearances)('high contrast, %s appearance', (appearance) => {
  const colors = highContrastPalettes[appearance];

  it.each(textColorPairs)('%s on %s reaches WCAG AAA', (foreground, background) => {
    const ratio = calculateContrastRatio(colors[foreground], colors[background]);
    expect(ratio).toBeGreaterThanOrEqual(WCAG_AAA_TEXT_RATIO);
  });
});
