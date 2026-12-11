import { useEffect } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { radius } from '../theme/shape';
import { useTheme } from '../theme/theme-provider';
import { Text } from './text';

export interface ChipProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  /** Selected chips are filled; the state is also announced, not shown by color alone. */
  selected?: boolean;
}

const FILL_MS = 180;

/**
 * A small rounded label for collections, people and tags. Selecting one fills it from the
 * inside out (none of that with reduce motion).
 */
export function Chip({ label, selected = false, ...props }: ChipProps) {
  const { colors, reduceMotion } = useTheme();
  const fill = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    fill.set(
      reduceMotion ? (selected ? 1 : 0) : withTiming(selected ? 1 : 0, { duration: FILL_MS }),
    );
  }, [selected, reduceMotion, fill]);
  const fillStyle = useAnimatedStyle(() => ({
    opacity: fill.get(),
    transform: [{ scale: 0.6 + 0.4 * fill.get() }],
  }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: colors.chip, borderColor: selected ? colors.text : colors.chip },
        pressed && styles.pressed,
      ]}
      {...props}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.fill, { backgroundColor: colors.text }, fillStyle]}
      />
      <Text
        variant="caption"
        font="bodyStrong"
        numberOfLines={1}
        style={{ color: selected ? colors.bg : colors.text }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    overflow: 'hidden',
  },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.pill },
  pressed: { opacity: 0.85 },
});
