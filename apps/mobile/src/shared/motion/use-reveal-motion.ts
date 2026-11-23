import { useTheme } from '@recto/ui';
import { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

const REVEAL_MS = 220;
const LEAVE_MS = 160;

/**
 * Props for an `Animated.View` that fades in, fades out and slides into place when a list
 * changes. With reduce motion on (the preference or the system), there are none.
 */
export function useRevealMotion() {
  const { reduceMotion } = useTheme();
  if (reduceMotion) return {};
  return {
    entering: FadeIn.duration(REVEAL_MS),
    exiting: FadeOut.duration(LEAVE_MS),
    layout: LinearTransition.duration(REVEAL_MS),
  };
}
