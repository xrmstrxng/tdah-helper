export const themeNames = ['minimal', 'ocean', 'editorial', 'red-wine'] as const;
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
  /** Strong highlight for the single "now" item. Text on it uses `onNow`. */
  now: string;
  onNow: string;
  /** "Attention" level: text `att` on background `attBg`. */
  attBg: string;
  att: string;
  /**
   * Overdue and errors: text `late` on background `lateBg`, always paired with an icon or
   * text. Never use `late` as text on `bg` or `surface`: it is unreadable in some dark themes.
   */
  lateBg: string;
  late: string;
  done: string;
}

export type ColorRole = keyof ColorTokens;

export interface FontTokens {
  title: string;
  body: string;
  bodyStrong: string;
  /** Dates, counters and times. */
  mono: string;
}

export interface Theme {
  name: ThemeName;
  appearance: Appearance;
  colors: ColorTokens;
  fonts: FontTokens;
}
