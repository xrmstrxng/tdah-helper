import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/theme-provider';
import { Text } from './text';

type ButtonVariant = 'primary' | 'secondary';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  /** Layout only (flex, margins). Colors and shape come from the theme. */
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, variant = 'primary', style, ...props }: ButtonProps) {
  const { colors } = useTheme();
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        isPrimary
          ? { backgroundColor: colors.now }
          : { backgroundColor: colors.surface, borderColor: colors.text, borderWidth: 2 },
        pressed && styles.pressed,
        style,
      ]}
      {...props}
    >
      <Text variant="title" style={{ color: isPrimary ? colors.onNow : colors.text }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 112,
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderRadius: 4,
    justifyContent: 'flex-end',
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
