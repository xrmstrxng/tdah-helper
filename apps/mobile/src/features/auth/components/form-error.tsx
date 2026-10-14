import { Text, useTheme } from '@echodump/ui';
import { StyleSheet } from 'react-native';

/** A form-level error, already translated. `late` text only appears on `lateBg`. */
export function FormError({ message }: { message: string | undefined }) {
  const { colors } = useTheme();
  if (!message) return null;
  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      font="bodyStrong"
      style={[styles.box, { color: colors.late, backgroundColor: colors.lateBg }]}
    >
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  box: { padding: 12, borderRadius: 4 },
});
