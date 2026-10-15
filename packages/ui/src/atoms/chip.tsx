import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { radius } from '../theme/shape';
import { useTheme } from '../theme/theme-provider';
import { Text } from './text';

export interface ChipProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  /** Selected chips are filled; the state is also announced, not shown by color alone. */
  selected?: boolean;
}

/** A small rounded label for collections, people and tags. */
export function Chip({ label, selected = false, ...props }: ChipProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.text, borderColor: colors.text }
          : { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
      ]}
      {...props}
    >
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
  },
  pressed: { opacity: 0.85 },
});
