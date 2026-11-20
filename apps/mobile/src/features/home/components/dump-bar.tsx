import { Text, radius, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

/** Looks like a field, opens capture: one tap from Home to typing. */
export function DumpBar({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Pressable
      testID="home-dump"
      accessibilityRole="button"
      accessibilityLabel={t('home.dump')}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bar,
        { backgroundColor: colors.surface },
        pressed && styles.pressed,
      ]}
    >
      <Text tone="muted" style={styles.placeholder} numberOfLines={1}>
        {t('home.dump')}
      </Text>
      <Text variant="label" tone="muted" font="mono">
        {t('home.dumpHint')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 58,
    borderRadius: radius.card,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  placeholder: { flex: 1 },
  pressed: { opacity: 0.85 },
});
