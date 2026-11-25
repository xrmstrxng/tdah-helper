import { Text, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useToday } from '../hooks/use-today';

/** "● 3 coming back today", linking to Home (the agenda); hidden when nothing is due. */
export function EchoesTodayLink() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const today = useToday();
  const count = [...today.overdue, ...today.today].filter(
    (item) => item.status === 'pending',
  ).length;
  if (count === 0) return null;
  return (
    <Pressable
      testID="home-echoes-today"
      accessibilityRole="link"
      onPress={() => {
        router.navigate('/');
      }}
      style={styles.link}
    >
      <View style={[styles.dot, { backgroundColor: colors.now }]} />
      <Text tone="accent" font="bodyStrong">
        {t('today.comingBack', { count })}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
});
