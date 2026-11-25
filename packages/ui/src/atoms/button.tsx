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

/**
 * `primary`: ink fill. `accent`: wine fill, kept for the one Save of a screen. `secondary`:
 * outlined. `quiet`: underlined text.
 */
type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'quiet';
/**
 * `large`: full-width actions. `regular`: pills in forms and toolbars. `small`: a caption-sized
 * link in grey, without the underline ("See the month" under the mood faces).
 */
type ButtonSize = 'large' | 'regular' | 'small';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Layout only (flex, margins). Colors and shape come from the theme. */
  style?: StyleProp<ViewStyle>;
}

function getVariantColors(variant: ButtonVariant, colors: ColorTokens) {
  if (variant === 'primary') {
    return { container: { backgroundColor: colors.text }, text: colors.bg };
  }
  if (variant === 'accent') {
    return { container: { backgroundColor: colors.now }, text: colors.onNow };
  }
  if (variant === 'secondary') {
    return {
      container: { borderColor: colors.border, borderWidth: 1 },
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
  const isSmallLink = variant === 'quiet' && size === 'small';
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
        variant={size === 'large' ? 'title' : size === 'small' ? 'caption' : 'body'}
        font={size === 'small' ? 'body' : 'bodyStrong'}
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.label,
          { color: isSmallLink ? colors.muted : variantColors.text },
          variant === 'quiet' && !isSmallLink && styles.quietText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  large: { minHeight: 56, paddingHorizontal: 24, borderRadius: radius.card },
  // 44 is the minimum comfortable touch target.
  regular: { minHeight: 44, paddingHorizontal: 18, borderRadius: radius.pill },
  small: { minHeight: 32, paddingHorizontal: 12, borderRadius: radius.pill },
  quiet: { minHeight: 44, paddingHorizontal: 0, alignSelf: 'center' },
  label: { textAlign: 'center' },
  quietText: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.5 },
});
