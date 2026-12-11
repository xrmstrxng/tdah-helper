import type { Appearance, ColorTokens, ThemeName } from './tokens';

// Values come from docs/design/themes.md. The contrast test (contrast.test.ts) must pass for
// every appearance; when it fails, adjust the value minimally and update the doc.
//
// The accent is navy since the Phase 7 review (ADR 0037): the maintainer found that a red accent
// read as a warning or something overdue. Wine stays for `late` and the record button (`record`), so red means late or "record".
//
// `done` is green since 2026-12-01: the maintainer asked for a green check on done dated notes.
// The handoff's grey never got used.
export const palettes: Record<ThemeName, Record<Appearance, ColorTokens>> = {
  recto: {
    light: {
      bg: '#FFFFFF',
      surface: '#F4F3F0',
      text: '#0B0B0B',
      muted: '#6B6A66',
      border: '#E6E5E2',
      now: '#1B2F6E',
      onNow: '#FFFFFF',
      record: '#9C2440',
      attBg: '#E9EDF7',
      att: '#1B2F6E',
      lateBg: '#F6EAED',
      late: '#7E1A30',
      done: '#2A7349',
      chip: '#EFEEEB',
      scrim: 'rgba(11,11,11,0.28)',
    },
    dark: {
      bg: '#0B0B0B',
      surface: '#151514',
      text: '#F4F3F0',
      muted: '#9A9995',
      border: '#262624',
      // A step lighter than the light navy: the light one all but disappears on black (1.6:1);
      // this one shows as much as the old wine did (2.6:1) and still carries white text.
      now: '#2E4FA3',
      onNow: '#FFFFFF',
      record: '#9C2440',
      attBg: '#121A33',
      att: '#8FA6E8',
      lateBg: '#1F0D11',
      late: '#E35560',
      done: '#5FBF86',
      chip: '#1E1E1C',
      scrim: 'rgba(0,0,0,0.55)',
    },
  },
};

/**
 * High contrast (Phase 6): every text pair reaches WCAG AAA (7:1). Pure black and white, darker
 * muted text, visible hairlines. In dark, accent and late text are white on a tint: a color
 * light enough for 7:1 on black loses its hue (the maintainer rejected the pink this made of
 * the wine).
 */
export const highContrastPalettes: Record<Appearance, ColorTokens> = {
  light: {
    bg: '#FFFFFF',
    surface: '#F2F1EE',
    text: '#000000',
    muted: '#3A3936',
    border: '#6B6A66',
    now: '#15255A',
    onNow: '#FFFFFF',
    record: '#7E1A30',
    attBg: '#E9EDF7',
    att: '#15255A',
    lateBg: '#F6EAED',
    late: '#6A1226',
    done: '#1B5232',
    chip: '#E8E7E3',
    scrim: 'rgba(0,0,0,0.4)',
  },
  dark: {
    bg: '#000000',
    surface: '#0F0F0E',
    text: '#FFFFFF',
    muted: '#CFCECA',
    border: '#8A8985',
    now: '#2E4FA3',
    onNow: '#FFFFFF',
    record: '#9C2440',
    attBg: '#0D1430',
    att: '#FFFFFF',
    lateBg: '#24090F',
    late: '#FFFFFF',
    done: '#7FD8A2',
    chip: '#1C1C1A',
    scrim: 'rgba(0,0,0,0.7)',
  },
};
