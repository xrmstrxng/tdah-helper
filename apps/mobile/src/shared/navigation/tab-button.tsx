import { Text, useTheme } from '@recto/ui';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet } from 'react-native';

interface TabButtonProps extends TabTriggerSlotProps {
  label: string;
}

/** A text-only tab: the active one is ink, the others muted (the handoff's faint grey fails AA). */
export function TabButton({ label, isFocused, ...props }: TabButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      style={styles.tab}
      {...props}
    >
      <Text
        variant="caption"
        font="bodyStrong"
        numberOfLines={1}
        style={{ color: isFocused ? colors.text : colors.muted }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
