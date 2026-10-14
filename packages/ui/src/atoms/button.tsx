import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { radius } from '../theme/shape';
import type { ColorTokens } from '../theme/tokens';
import { useTheme } from '../theme/theme-provider';
import { Text } from './text';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';
/** `large`: the main actions on Home. `regular`: forms and screens. */
type ButtonSize = 'large' | 'regular';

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
        variant={size === 'large' ? 'title' : 'body'}
        font="bodyStrong"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.label,
          { color: variantColors.text },
          variant === 'quiet' && styles.quietText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  large: { minHeight: 96, paddingHorizontal: 24, borderRadius: radius.card },
  // 48 is the minimum comfortable touch target.
  regular: { minHeight: 52, paddingHorizontal: 20, borderRadius: radius.control },
  quiet: { minHeight: 44, paddingHorizontal: 0, alignSelf: 'center' },
  label: { textAlign: 'center' },
  quietText: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.5 },
});
