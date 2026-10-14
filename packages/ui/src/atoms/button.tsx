import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { ColorTokens } from '../theme/tokens';
import { useTheme } from '../theme/theme-provider';
import { Text } from './text';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';
/** `block`: the big home actions. `regular`: forms and screens. */
type ButtonSize = 'block' | 'regular';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Layout only (flex, margins). Colors and shape come from the theme. */
  style?: StyleProp<ViewStyle>;
}

function getVariantColors(variant: ButtonVariant, colors: ColorTokens) {
  if (variant === 'primary') {
    return { container: { backgroundColor: colors.now }, text: colors.onNow };
  }
  if (variant === 'secondary') {
    return {
      container: { backgroundColor: colors.surface, borderColor: colors.text, borderWidth: 2 },
      text: colors.text,
    };
  }
  return { container: {}, text: colors.text };
}

export function Button({
  label,
  variant = 'primary',
  size = 'regular',
  style,
  disabled,
  ...props
}: ButtonProps) {
  const { colors } = useTheme();
  const variantColors = getVariantColors(variant, colors);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        styles[size],
        variant === 'quiet' && styles.quiet,
        variantColors.container,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      <Text
        variant={size === 'block' ? 'title' : 'body'}
        font="bodyStrong"
        style={[{ color: variantColors.text }, variant === 'quiet' && styles.quietText]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 4 },
  block: { minHeight: 112, paddingHorizontal: 24, paddingVertical: 20, justifyContent: 'flex-end' },
  // 48 is the minimum comfortable touch target.
  regular: { minHeight: 48, paddingHorizontal: 20, justifyContent: 'center', alignItems: 'center' },
  quiet: { paddingHorizontal: 0, alignItems: 'flex-start' },
  quietText: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.5 },
});
