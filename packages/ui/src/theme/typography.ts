import type { FontTokens } from './tokens';

// Family names match the keys loaded by `minimalFontAssets` (fonts.ts).
export const minimalFonts: FontTokens = {
  title: 'Geist_700Bold',
  body: 'Geist_400Regular',
  bodyStrong: 'Geist_600SemiBold',
  mono: 'GeistMono_400Regular',
};

export const typeScale = {
  display: { fontSize: 40, lineHeight: 44, letterSpacing: -1.2 },
  title: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  body: { fontSize: 17, lineHeight: 24, letterSpacing: 0 },
  caption: { fontSize: 13, lineHeight: 18, letterSpacing: 0.2 },
} as const;

export type TypeVariant = keyof typeof typeScale;
