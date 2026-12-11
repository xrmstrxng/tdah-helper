import { useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { tapLight } from '../motion/haptics';
import { useSaveEcho } from '../motion/save-echo';

/**
 * The one wine button (`record`, kept wine when the accent turned navy): opens capture from
 * every tab. Its dot pulses once per saved note.
 */
export function RecordButton() {
  const { t } = useTranslation();
  const { colors, reduceMotion } = useTheme();
  const router = useRouter();
  const saves = useSaveEcho();
  const seen = useRef(saves);
  const scale = useSharedValue(1);
  const dotStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  useEffect(() => {
    if (saves === seen.current) return;
    seen.current = saves;
    if (reduceMotion) return;
    // The save echo: once out and back, never looping.
    scale.set(withSequence(withTiming(1.7, { duration: 180 }), withTiming(1, { duration: 260 })));
  }, [saves, reduceMotion, scale]);

  return (
    // A column as wide as each tab, so the bar stays symmetric around the button.
    <View style={styles.column}>
      <Pressable
        testID="tab-record"
        accessibilityRole="button"
        accessibilityLabel={t('tabs.record')}
        onPress={() => {
          tapLight();
          router.push('/notes/new');
        }}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.record },
          pressed && styles.pressed,
        ]}
      >
        <Animated.View
          testID="save-echo"
          style={[styles.dot, { backgroundColor: colors.onNow }, dotStyle]}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  column: { flex: 1, alignItems: 'center' },
  dot: { width: 18, height: 18, borderRadius: 9 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
});
