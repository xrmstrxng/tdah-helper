import type { Appearance, ColorTokens, ThemeName } from './tokens';

// Values come from docs/design/themes.md. The contrast test (contrast.test.ts) must pass for
// every appearance; when it fails, adjust the value minimally and update the doc.
export const palettes: Record<ThemeName, Record<Appearance, ColorTokens>> = {
  recto: {
    light: {
      bg: '#FFFFFF',
      surface: '#F4F3F0',
      text: '#0B0B0B',
      muted: '#6B6A66',
      border: '#E6E5E2',
      now: '#9C2440',
      onNow: '#FFFFFF',
      attBg: '#F6EAED',
      att: '#9C2440',
      lateBg: '#F6EAED',
      late: '#7E1A30',
      done: '#5F5E5B',
      chip: '#EFEEEB',
      scrim: 'rgba(11,11,11,0.28)',
    },
    dark: {
      bg: '#0B0B0B',
      surface: '#151514',
      text: '#F4F3F0',
      muted: '#9A9995',
      border: '#262624',
      // The same wine as light: the maintainer wanted one wine, not a brighter red at night.
      now: '#9C2440',
      onNow: '#FFFFFF',
      attBg: '#1F0D11',
      att: '#E35560',
      lateBg: '#1F0D11',
      late: '#E35560',
      done: '#8A8985',
      chip: '#1E1E1C',
      scrim: 'rgba(0,0,0,0.55)',
    },
  },
};

/**
 * High contrast (Phase 6): every text pair reaches WCAG AAA (7:1). Pure black and white, darker
 * muted text, visible hairlines. In dark, accent and late text are white on a wine tint: a red
 * light enough for 7:1 on black reads as pink, which the maintainer rejected.
 */
export const highContrastPalettes: Record<Appearance, ColorTokens> = {
  light: {
    bg: '#FFFFFF',
    surface: '#F2F1EE',
    text: '#000000',
    muted: '#3A3936',
    border: '#6B6A66',
    now: '#7E1A30',
    onNow: '#FFFFFF',
    attBg: '#F6EAED',
    att: '#6A1226',
    lateBg: '#F6EAED',
    late: '#6A1226',
    done: '#3A3936',
    chip: '#E8E7E3',
    scrim: 'rgba(0,0,0,0.4)',
  },
  dark: {
    bg: '#000000',
    surface: '#0F0F0E',
    text: '#FFFFFF',
    muted: '#CFCECA',
    border: '#8A8985',
    now: '#9C2440',
    onNow: '#FFFFFF',
    attBg: '#24090F',
    att: '#FFFFFF',
    lateBg: '#24090F',
    late: '#FFFFFF',
    done: '#CFCECA',
    chip: '#1C1C1A',
    scrim: 'rgba(0,0,0,0.7)',
  },
};
