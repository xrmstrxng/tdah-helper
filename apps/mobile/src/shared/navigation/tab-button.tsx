import { Text, radius, useTheme } from '@recto/ui';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet } from 'react-native';

interface TabButtonProps extends TabTriggerSlotProps {
  label: string;
  /** `bar`: centered in the bottom bar. `side`: a full-width row in the wide sidebar. */
  placement?: 'bar' | 'side';
}

/** A text-only tab: the active one is ink, the others muted (the handoff's faint grey fails AA). */
export function TabButton({ label, isFocused, placement = 'bar', ...props }: TabButtonProps) {
  const { colors } = useTheme();
  const isSide = placement === 'side';
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      style={[
        isSide ? styles.side : styles.bar,
        isSide && isFocused && { backgroundColor: colors.surface },
      ]}
      {...props}
    >
      <Text
        variant={isSide ? 'body' : 'caption'}
        font="bodyStrong"
        numberOfLines={1}
        // Large system text shrinks the label instead of pushing the other tabs around.
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.3}
        style={{ color: isFocused ? colors.text : colors.muted }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  side: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: radius.control,
  },
});
