import type { Appearance } from './tokens';

/**
 * Five steps from green to wine, best to worst, for the mood faces (maintainer, 2026-11-23).
 * Graphics, not text: each reaches at least 3:1 on its background (WCAG 1.4.11), and dark
 * steps are lighter so outlines show on black. The last step is the `late` wine, not the
 * accent: since ADR 0037 the accent is navy and red is kept for what is late or rough.
 */
export const moodScales: Record<Appearance, readonly [string, string, string, string, string]> = {
  light: ['#2E7D4F', '#5F8A1E', '#A87A0A', '#B9561C', '#9C2440'],
  dark: ['#5DB37E', '#9DBB5A', '#D9AE47', '#E08A55', '#E35560'],
};
