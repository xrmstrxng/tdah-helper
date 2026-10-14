import type { Appearance } from '@echodump/ui';
import { useColorScheme } from 'react-native';

/** Follows the system light/dark setting (the `auto` preference, the only one until Phase 5). */
export function useAppearance(): Appearance {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}
