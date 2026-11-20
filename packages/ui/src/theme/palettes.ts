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
      now: '#8A1630',
      onNow: '#FFFFFF',
      attBg: '#F6EAED',
      att: '#8A1630',
      lateBg: '#F6EAED',
      late: '#6E0F24',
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
      now: '#C2344D',
      onNow: '#FFFFFF',
      attBg: '#2B1217',
      att: '#F08A9C',
      lateBg: '#2B1217',
      late: '#F08A9C',
      done: '#8A8985',
      chip: '#1E1E1C',
      scrim: 'rgba(0,0,0,0.55)',
    },
  },
};
