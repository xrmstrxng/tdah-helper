import { useTheme } from '@echodump/ui';
import { Pressable, StyleSheet, View } from 'react-native';

interface CheckboxProps {
  checked: boolean;
  label: string;
  onPress: () => void;
}

/** A checklist box: the checked state is announced and shown by a mark, not by color alone. */
export function Checkbox({ checked, label, onPress }: CheckboxProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      hitSlop={8}
      onPress={onPress}
      style={[
        styles.box,
        { borderColor: colors.text, backgroundColor: checked ? colors.text : colors.surface },
      ]}
    >
      {checked ? <View style={[styles.mark, { borderColor: colors.bg }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // A tick drawn from two borders of a rotated box.
  mark: {
    width: 8,
    height: 14,
    marginTop: -3,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    transform: [{ rotate: '45deg' }],
  },
});
