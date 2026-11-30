import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, useTheme, type IconName } from '@recto/ui';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

export interface SwipeAction {
  label: string;
  icon: IconName;
  /** `danger` is wine: deleting. */
  tone?: 'neutral' | 'danger';
  onPress: () => void;
}

const ACTION_WIDTH = 76;

/**
 * A row that slides left to show its actions (notes and collections rule 49), like mail
 * apps. Tapping an action closes the row first; letting go closes it too.
 */
export function SwipeActions({
  actions,
  children,
}: {
  actions: readonly SwipeAction[];
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const renderRightActions = (
    _progress: unknown,
    _translation: unknown,
    methods: SwipeableMethods,
  ) => (
    <View style={styles.actions}>
      {actions.map((action) => {
        const isDanger = action.tone === 'danger';
        return (
          <Pressable
            key={action.label}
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
        );
      })}
    </View>
  );
  return (
    <ReanimatedSwipeable
      friction={1}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight={false}
      renderRightActions={renderRightActions}
      // The row covers the actions until it slides away: no text showing through.
      childrenContainerStyle={{ backgroundColor: colors.bg }}
    >
      {children}
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
  action: { width: ACTION_WIDTH, alignItems: 'center', justifyContent: 'center', gap: 4 },
  pressed: { opacity: 0.8 },
});
