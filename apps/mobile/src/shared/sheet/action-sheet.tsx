import { Text, radius, useTheme } from '@recto/ui';
import { BlurView } from 'expo-blur';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ActionSheetProps {
  visible: boolean;
  title?: string | undefined;
  /** At the right of the title: the one action that closes the sheet ("Done", "Back"). */
  action?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  testID?: string | undefined;
}

/** Where the card waits below the screen before it springs up. */
const HIDDEN_Y = 480;
const LEAVE_MS = 200;

/**
 * A card at the bottom of the screen over a blurred scrim (asked by the maintainer on
 * 2026-11-25: the screen stays visible behind, out of focus). It springs up from below and
 * slides back down when it closes (a fade with reduce motion). Tapping outside closes it. The
 * card rises with the keyboard and scrolls when it is taller than the room left, so a typed
 * date stays in view.
 */
export function ActionSheet(props: ActionSheetProps) {
  const { visible, title, action, onClose, children, testID } = props;
  const { t } = useTranslation();
  const { colors, appearance, highContrast, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  // The modal stays mounted while the card slides out: shown follows visible on the way in
  // (adjusted during render) and waits for the animation on the way out.
  const [shown, setShown] = useState(visible);
  if (visible && !shown) setShown(true);
  const offset = useSharedValue(HIDDEN_Y);
  const scrim = useSharedValue(0);
  const hide = () => {
    setShown(false);
  };

  useEffect(() => {
    if (visible) {
      if (reduceMotion) {
        offset.set(0);
        scrim.set(1);
      } else {
        offset.set(withSpring(0, { damping: 20, stiffness: 190, mass: 0.9 }));
        scrim.set(withTiming(1, { duration: 180 }));
      }
      return;
    }
    if (reduceMotion) {
      offset.set(HIDDEN_Y);
      scrim.set(0);
      const frame = requestAnimationFrame(hide);
      return () => {
        cancelAnimationFrame(frame);
      };
    }
    scrim.set(withTiming(0, { duration: LEAVE_MS }));
    offset.set(
      withTiming(HIDDEN_Y, { duration: LEAVE_MS }, (finished) => {
        if (finished) scheduleOnRN(hide);
      }),
    );
    return undefined;
  }, [visible, reduceMotion, offset, scrim]);

  const cardStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }));

  return (
    <Modal
      visible={shown}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root} testID={testID}>
        <Animated.View style={[StyleSheet.absoluteFill, scrimStyle]}>
          {highContrast ? null : (
            <BlurView tint={appearance} intensity={30} style={StyleSheet.absoluteFill} />
          )}
          <Pressable
            testID="sheet-backdrop"
            accessibilityRole="button"
            accessibilityLabel={t('sheet.close')}
            onPress={onClose}
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          />
        </Animated.View>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}
          pointerEvents="box-none"
        >
          <Animated.View style={[styles.cardFrame, cardStyle]}>
            <ScrollView
              style={[styles.card, { backgroundColor: colors.bg }]}
              contentContainerStyle={[styles.content, { paddingBottom: 24 + insets.bottom }]}
              keyboardShouldPersistTaps="handled"
              bounces={false}
            >
              {title || action ? (
                <View style={styles.titleRow}>
                  {title ? (
                    <Text
                      variant="title"
                      accessibilityRole="header"
                      numberOfLines={2}
                      style={styles.title}
                    >
                      {title}
                    </Text>
                  ) : null}
                  {action}
                </View>
              ) : null}
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  avoid: { flex: 1, justifyContent: 'flex-end' },
  cardFrame: { width: '100%', maxHeight: '85%', flexGrow: 0 },
  card: {
    width: '100%',
    maxWidth: 700,
    flexGrow: 0,
    alignSelf: 'center',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 16 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: { flex: 1 },
});
