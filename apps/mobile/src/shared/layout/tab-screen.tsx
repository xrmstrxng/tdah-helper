import { useTheme } from '@recto/ui';
import { useFocusEffect, usePathname } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

/** The tabs from left to right, to know which way a switch moves. */
const TAB_ORDER = ['/', '/today', '/browse', '/profile'];
let lastTabIndex = 0;
const SLIDE_PX = 8;
const SLIDE_MS = 180;

/**
 * Frame of a tab. The status bar is cleared by the tabs layout (the phone header sits under
 * it), so the screen itself starts right below the header, with its title first. When the
 * tab gains focus its content fades in with a short slide toward the tab that was open, in
 * place: nothing remounts, so scroll positions and typed text survive the switch.
 */
export function TabScreen({ children }: { children: ReactNode }) {
  const { colors, reduceMotion } = useTheme();
  const pathname = usePathname();
  const opacity = useSharedValue(1);
  const shift = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      const index = Math.max(TAB_ORDER.indexOf(pathname), 0);
      const direction = index >= lastTabIndex ? 1 : -1;
      lastTabIndex = index;
      if (reduceMotion) return;
      opacity.set(0);
      shift.set(direction * SLIDE_PX);
      opacity.set(withTiming(1, { duration: SLIDE_MS }));
      shift.set(withTiming(0, { duration: SLIDE_MS }));
    }, [pathname, reduceMotion, opacity, shift]),
  );

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: shift.get() }],
  }));

  return (
    <Animated.View style={[styles.screen, { backgroundColor: colors.bg }, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
