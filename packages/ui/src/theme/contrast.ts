import type { ColorRole } from './tokens';

/** WCAG 2.x AA minimum for normal size text. */
export const WCAG_AA_TEXT_RATIO = 4.5;

/** WCAG 2.x AAA for normal size text: what high contrast promises. */
export const WCAG_AAA_TEXT_RATIO = 7;

/** Every foreground/background pair the UI renders as text. Each must reach AA. */
export const textColorPairs: readonly (readonly [foreground: ColorRole, background: ColorRole])[] =
  [
    ['text', 'bg'],
    ['text', 'surface'],
    ['muted', 'bg'],
    ['muted', 'surface'],
    ['onNow', 'now'],
    ['onNow', 'record'],
    ['att', 'attBg'],
    ['late', 'lateBg'],
    ['done', 'bg'],
    ['done', 'surface'],
    ['text', 'chip'],
    ['muted', 'chip'],
    ['att', 'bg'],
    ['att', 'surface'],
  ];

function toLinearChannel(value: number): number {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of a `#RRGGBB` color, as defined by WCAG. */
export function calculateRelativeLuminance(hex: string): number {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) throw new RangeError(`Expected #RRGGBB, got ${hex}`);
  const [red, green, blue] = [1, 3, 5].map((start) =>
    toLinearChannel(Number.parseInt(hex.slice(start, start + 2), 16)),
  ) as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function calculateContrastRatio(foreground: string, background: string): number {
  const first = calculateRelativeLuminance(foreground);
  const second = calculateRelativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
