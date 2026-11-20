import { Text, radius, useTheme } from '@recto/ui';
import { Pressable, StyleSheet } from 'react-native';

interface EchoOptionProps {
  label: string;
  hint: string;
  selected: boolean;
  disabled?: boolean;
  testID?: string;
  onPress?: () => void;
}

/** One tile of "Bring it back": selected tiles get the soft wine background and border. */
export function EchoOption({
  label,
  hint,
  selected,
  disabled = false,
  testID,
  onPress,
}: EchoOptionProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityHint={hint}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.tile,
        selected
          ? { backgroundColor: colors.attBg, borderColor: colors.att }
          : { backgroundColor: colors.bg, borderColor: colors.border },
        disabled && styles.disabled,
      ]}
    >
      <Text font="bodyStrong" style={selected ? { color: colors.att } : undefined}>
        {label}
      </Text>
      <Text variant="caption" tone="muted" style={selected ? { color: colors.att } : undefined}>
        {hint}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 72,
    padding: 14,
    gap: 4,
    borderRadius: radius.tile,
    borderWidth: 1,
  },
  disabled: { opacity: 0.55 },
});
