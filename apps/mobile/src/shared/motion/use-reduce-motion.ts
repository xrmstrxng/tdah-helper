import { useReducedMotion } from 'react-native-reanimated';

/** Motion stays off when the user asked for it in rec.to or in the system settings. */
export function useReduceMotion(preference: boolean): boolean {
  const system = useReducedMotion();
  return preference || system;
}
