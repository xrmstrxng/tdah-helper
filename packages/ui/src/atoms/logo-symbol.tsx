import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/theme-provider';

interface LogoSymbolProps {
  size: number;
  /** The dot blinks once when the symbol appears, like a camera's recording light. */
  blink?: boolean;
}

/** The straight r and its dot, drawn on the logo's 100 unit grid. */
export function LogoSymbol({ size, blink = false }: LogoSymbolProps) {
  const { colors, reduceMotion } = useTheme();
  const dot = useSharedValue(1);
  useEffect(() => {
    if (!blink || reduceMotion) return;
    dot.set(withSequence(withTiming(0.15, { duration: 160 }), withTiming(1, { duration: 320 })));
  }, [blink, reduceMotion, dot]);
  const dotStyle = useAnimatedStyle(() => ({ opacity: dot.get() }));
  const unit = size / 100;
  const box = (x: number, y: number, width: number, height: number) => ({
    position: 'absolute' as const,
    left: x * unit,
    top: y * unit,
    width: width * unit,
    height: height * unit,
  });
  return (
    <View style={{ width: size, height: size }}>
      <View style={[box(9, 15, 20, 70), { backgroundColor: colors.text }]} />
      <View style={[box(9, 15, 46, 20), { backgroundColor: colors.text }]} />
      <Animated.View
        style={[
          box(65, 59, 26, 26),
          { backgroundColor: colors.record, borderRadius: 13 * unit },
          dotStyle,
        ]}
      />
    </View>
  );
}
