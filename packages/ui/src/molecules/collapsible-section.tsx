import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Text } from '../atoms/text';
import { useTheme } from '../theme/theme-provider';

export interface CollapsibleSectionProps {
  /** Already translated. */
  title: string;
  testID?: string;
  children: ReactNode;
}

/** A titled row on a hairline that opens to show its content; starts closed. */
export function CollapsibleSection({ title, testID, children }: CollapsibleSectionProps) {
  const { colors, reduceMotion } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  // Reanimated's props take an animation or nothing, not `undefined`, so they are spread in.
  const layout = reduceMotion ? {} : { layout: LinearTransition.duration(220) };
  const fade = reduceMotion
    ? {}
    : { entering: FadeIn.duration(220), exiting: FadeOut.duration(140) };
  return (
    <Animated.View {...layout} style={[styles.section, { borderBottomColor: colors.border }]}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={() => {
          setIsOpen(!isOpen);
        }}
        style={styles.header}
      >
        <Text variant="title">{title}</Text>
        <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} />
      </Pressable>
      {isOpen ? (
        <Animated.View {...fade}>
          <View style={styles.content}>{children}</View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  section: { borderBottomWidth: StyleSheet.hairlineWidth },
  header: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: { gap: 32, paddingTop: 8, paddingBottom: 36 },
});
