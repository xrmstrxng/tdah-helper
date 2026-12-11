import type { FontTokens } from './tokens';

// Family names match the keys loaded by `fontAssets` (fonts.ts).
export const fonts: FontTokens = {
  display: 'InstrumentSerif_400Regular',
  title: 'Geist_600SemiBold',
  body: 'Geist_400Regular',
  bodyStrong: 'Geist_500Medium',
  mono: 'GeistMono_400Regular',
  monoStrong: 'GeistMono_500Medium',
};

/**
 * The readable font preference (Phase 6): Atkinson Hyperlegible, drawn so similar letters
 * (I, l, 1; b, d) stay apart, replaces the serif and Geist. Dates keep Geist Mono so columns
 * still line up.
 */
export const readableFonts: FontTokens = {
  ...fonts,
  display: 'AtkinsonHyperlegible_700Bold',
  title: 'AtkinsonHyperlegible_700Bold',
  body: 'AtkinsonHyperlegible_400Regular',
  bodyStrong: 'AtkinsonHyperlegible_700Bold',
};

export const typeScale = {
  /** Serif screen titles: phone 46, wide web 54. */
  display: { fontSize: 46, lineHeight: 48, letterSpacing: 0 },
  displayWide: { fontSize: 54, lineHeight: 56, letterSpacing: 0 },
  title: { fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  body: { fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  /** The capture text field. */
  composer: { fontSize: 20, lineHeight: 28, letterSpacing: 0 },
  caption: { fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  /** Uppercase, letter-spaced: section labels and meta lines. */
  label: { fontSize: 11, lineHeight: 14, letterSpacing: 0.9 },
} as const;

export type TypeVariant = keyof typeof typeScale;
