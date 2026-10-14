import { Text, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

/** Stands in for screens that later phases build. */
export function PlaceholderScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text tone="muted">{t('placeholder.comingSoon')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
});
