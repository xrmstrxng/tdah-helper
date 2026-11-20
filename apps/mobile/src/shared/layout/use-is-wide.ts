import { useWindowDimensions } from 'react-native';

/** From this width (a laptop browser) the tabs become a sidebar and a right rail appears. */
export const WIDE_MIN_WIDTH = 1024;

export function useIsWide(): boolean {
  return useWindowDimensions().width >= WIDE_MIN_WIDTH;
}
