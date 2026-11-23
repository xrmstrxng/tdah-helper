import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Short taps that confirm an action. Browsers have no haptics, so web does nothing.
const isSupported = Platform.OS === 'ios' || Platform.OS === 'android';

/** A light tap: a press that opens something, a saved note. */
export function tapLight(): void {
  if (isSupported) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** Something was done ("Já fiz"). */
export function tapSuccess(): void {
  if (isSupported) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
