import { Button, useTheme } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Home shows only the two actions: nothing else competes for attention (docs/design/user-flows.md).
export function HomeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={styles.actions}>
        <Button
          label={t('home.createNote')}
          size="block"
          accessibilityHint={t('home.createNoteHint')}
          style={styles.createNote}
          onPress={() => {
            router.push('/notes/new');
          }}
        />
        <Button
          label={t('home.browse')}
          size="block"
          accessibilityHint={t('home.browseHint')}
          variant="secondary"
          style={styles.browse}
          onPress={() => {
            router.push('/browse');
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  actions: { flex: 1, padding: 16, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  createNote: { flex: 3 },
  browse: { flex: 2 },
});
