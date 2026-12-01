export const themeNames = ['recto'] as const;
export type ThemeName = (typeof themeNames)[number];

/** The appearance actually rendered. The `auto` preference resolves to one of these. */
export const appearances = ['light', 'dark'] as const;
export type Appearance = (typeof appearances)[number];

export interface ColorTokens {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  /**
   * Navy accent (ADR 0037), used as a fill only: echo dot, primary Save, selected options. Text
   * on it uses `onNow`. Accent text on `bg` uses `att`, because dark `now` is too dim for text.
   */
  now: string;
  onNow: string;
  /**
   * The wine of the record button and the logo dot, the one red that is not "late"
   * (maintainer, 2026-11-25, ADR 0039): the app's mark, like a camera's recording light, while
   * everything else turned navy. The dot on the button uses `onNow`.
   */
  record: string;
  /** Soft navy: selected echo options, the birthday card. Text on it and accent text use `att`. */
  attBg: string;
  att: string;
  /**
   * Overdue and errors, the only wine left: text `late` on background `lateBg`, always
   * paired with an icon or text.
   */
  lateBg: string;
  late: string;
  /** Green: the check on a done dated note, always with the word or the date it belongs to. */
  done: string;
  /** Chip and tag background. */
  chip: string;
  /** Behind bottom sheets. Translucent, never a text color. */
  scrim: string;
}

export type ColorRole = keyof ColorTokens;

export interface FontTokens {
  /** Instrument Serif: screen titles and big counts only. */
  display: string;
  title: string;
  body: string;
  bodyStrong: string;
  /** Dates, counters, times and section labels. */
  mono: string;
  monoStrong: string;
}

/** How roomy lists are. */
export type Density = 'comfortable' | 'compact';

export interface Theme {
  name: ThemeName;
  appearance: Appearance;
  colors: ColorTokens;
  fonts: FontTokens;
  /** Multiplies every type size (the text size preference). */
  textScale: number;
  density: Density;
  /** The high contrast palette is in use (every text pair at 7:1). */
  highContrast: boolean;
  /** Atkinson Hyperlegible instead of the serif and Geist. */
  readableFont: boolean;
  /** No animation runs (the preference or the system setting). */
  reduceMotion: boolean;
  /** Green to wine, best to worst (mood faces). */
  moodScale: readonly [string, string, string, string, string];
}
