import type { MoodValue } from '@recto/contracts';

/** Mood rule 2: tapping another face picks it; tapping the picked face clears the day. */
export function calculateNextMood(
  current: MoodValue | undefined,
  tapped: MoodValue,
): MoodValue | undefined {
  return current === tapped ? undefined : tapped;
}
