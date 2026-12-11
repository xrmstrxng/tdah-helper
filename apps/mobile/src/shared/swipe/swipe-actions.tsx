import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, useTheme, type IconName } from '@recto/ui';
import { useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { tapLight } from '../motion/haptics';

export interface SwipeAction {
  label: string;
  icon: IconName;
  /** `danger` is wine: deleting. Dragging the row most of the way runs it on release. */
  tone?: 'neutral' | 'danger';
  onPress: () => void;
}

const ACTION_WIDTH = 76;
/** Dragged past this share of the row, letting go runs the danger action (like mail apps). */
const FULL_SWIPE_SHARE = 0.6;

interface RightActionsProps {
  actions: readonly SwipeAction[];
  translation: SharedValue<number>;
  methods: SwipeableMethods;
  rowWidth: number;
  isFullSwipe: SharedValue<boolean>;
}

/** The buttons behind the row. The danger one grows to fill whatever is dragged past them. */
function RightActions({ actions, translation, methods, rowWidth, isFullSwipe }: RightActionsProps) {
  const { colors } = useTheme();
  const pane = actions.length * ACTION_WIDTH;
  useAnimatedReaction(
    () => rowWidth > 0 && -translation.get() > rowWidth * FULL_SWIPE_SHARE,
    (now, before) => {
      if (now === before) return;
      isFullSwipe.set(now);
      if (now) scheduleOnRN(tapLight);
    },
  );
  const dangerStyle = useAnimatedStyle(() => ({
    width: ACTION_WIDTH + Math.max(0, -translation.get() - pane),
  }));
  return (
    <View style={styles.actions}>
      {actions.map((action) => {
        const isDanger = action.tone === 'danger';
        return (
          <Animated.View key={action.label} style={isDanger ? dangerStyle : styles.fixed}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={() => {
                methods.close();
                action.onPress();
              }}
              style={({ pressed }) => [
                styles.action,
                { backgroundColor: isDanger ? colors.lateBg : colors.surface },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name={action.icon} size={22} color={isDanger ? colors.late : colors.text} />
              <Text variant="caption" tone={isDanger ? 'late' : 'text'} numberOfLines={1}>
                {action.label}
              </Text>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

/**
 * A row that slides left to show its actions (notes and collections rule 49), like mail
 * apps. Tapping an action closes the row first; letting go closes it too. Dragged most of the
 * way, the danger action fills the pane and runs when the finger lifts.
 */
export function SwipeActions({
  actions,
  children,
}: {
  actions: readonly SwipeAction[];
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const swipeable = useRef<SwipeableMethods>(null);
  const [rowWidth, setRowWidth] = useState(0);
  const isFullSwipe = useSharedValue(false);
  const danger = actions.find((action) => action.tone === 'danger');
  return (
    <View
      onLayout={(event) => {
        setRowWidth(event.nativeEvent.layout.width);
      }}
    >
      <ReanimatedSwipeable
        ref={swipeable}
        friction={1}
        rightThreshold={ACTION_WIDTH / 2}
        overshootFriction={1}
        renderRightActions={(_progress, translation, methods) => (
          <RightActions
            actions={actions}
            translation={translation}
            methods={methods}
            rowWidth={rowWidth}
            isFullSwipe={isFullSwipe}
          />
        )}
        onSwipeableWillOpen={() => {
          if (!isFullSwipe.get() || !danger) return;
          isFullSwipe.set(false);
          swipeable.current?.close();
          danger.onPress();
        }}
        // The row covers the actions until it slides away: no text showing through.
        childrenContainerStyle={{ backgroundColor: colors.bg }}
      >
        {children}
      </ReanimatedSwipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
  fixed: { width: ACTION_WIDTH },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  pressed: { opacity: 0.8 },
});
