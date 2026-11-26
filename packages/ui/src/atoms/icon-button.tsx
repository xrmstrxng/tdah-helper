import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';
import { useTheme } from '../theme/theme-provider';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export interface IconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  name: IconName;
  /** Spoken by screen readers; there is no visible text. */
  label: string;
  /** The option behind the icon is set or open: navy icon on a navy tint. */
  active?: boolean;
  /** Something is happening (recording, transcribing): wine icon, or a spinner when `busy`. */
  alert?: boolean;
  busy?: boolean;
  size?: number;
}

/**
 * A round, icon-only button for toolbars (the capture sheet, the note page): one meaning per
 * icon, the label for screen readers, state shown by color and announced.
 */
export function IconButton({
  name,
  label,
  active = false,
  alert = false,
  busy = false,
  size = 22,
  disabled,
  ...props
}: IconButtonProps) {
  const { colors } = useTheme();
  const color = alert ? colors.late : active ? colors.att : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active, busy, disabled: Boolean(disabled) }}
      disabled={disabled ?? busy}
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        active && { backgroundColor: colors.attBg },
        alert && { backgroundColor: colors.lateBg },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      {...props}
    >
      {busy ? (
        <ActivityIndicator color={color} />
      ) : (
        <Ionicons name={name} size={size} color={color} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 44 is the minimum comfortable touch target.
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
});
