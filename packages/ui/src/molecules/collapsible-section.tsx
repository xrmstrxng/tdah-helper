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
  return (
    <Animated.View
      layout={reduceMotion ? undefined : LinearTransition.duration(220)}
      style={[styles.section, { borderBottomColor: colors.border }]}
    >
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
        <Animated.View
          entering={reduceMotion ? undefined : FadeIn.duration(220)}
          exiting={reduceMotion ? undefined : FadeOut.duration(140)}
        >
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
