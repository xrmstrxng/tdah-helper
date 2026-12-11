import type { MoodValue } from '@recto/contracts';
import { useTheme } from '@recto/ui';
import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { MoodFace } from './mood-face';

interface MoodFaceButtonProps {
  value: MoodValue;
  label: string;
  color: string;
  features: string;
  isPicked: boolean;
  onPress: () => void;
}

/**
 * One face of the picker. The picked one grows a little on a spring and its halo opens like
 * a ripple; the others settle back. Reduce motion keeps the fill and halo without movement.
 */
export function MoodFaceButton({
  value,
  label,
  color,
  features,
  isPicked,
  onPress,
}: MoodFaceButtonProps) {
  const { reduceMotion } = useTheme();
  const scale = useSharedValue(1);
  const halo = useSharedValue(isPicked ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) {
      scale.set(1);
      halo.set(isPicked ? 1 : 0);
      return;
    }
    scale.set(withSpring(isPicked ? 1.12 : 1, { damping: 10, stiffness: 220 }));
    halo.set(withTiming(isPicked ? 1 : 0, { duration: isPicked ? 320 : 160 }));
  }, [isPicked, reduceMotion, scale, halo]);
  const faceStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: halo.get(),
    transform: [{ scale: 0.5 + 0.5 * halo.get() }],
  }));
  return (
    <Pressable
      testID={`mood-${value}`}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: isPicked }}
      onPress={onPress}
      style={styles.face}
    >
      <Animated.View style={[styles.halo, { backgroundColor: `${color}29` }, haloStyle]} />
      <Animated.View style={faceStyle}>
        <MoodFace
          value={value}
          size={28}
          ink={color}
          picked={isPicked ? { fill: color, features } : undefined}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 24 },
});
