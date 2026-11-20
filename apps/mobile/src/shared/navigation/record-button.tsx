import { useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

/** The one wine button: opens capture from every tab. */
export function RecordButton() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Pressable
      testID="tab-record"
      accessibilityRole="button"
      accessibilityLabel={t('tabs.record')}
      onPress={() => {
        router.push('/notes/new');
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.now },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: colors.onNow }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  dot: { width: 18, height: 18, borderRadius: 9 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
});
