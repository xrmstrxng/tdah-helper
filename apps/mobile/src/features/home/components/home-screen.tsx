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
          testID="home-create-note"
          size="large"
          accessibilityHint={t('home.createNoteHint')}
          onPress={() => {
            router.push('/notes/new');
          }}
        />
        <Button
          label={t('home.browse')}
          testID="home-browse"
          size="large"
          variant="secondary"
          accessibilityHint={t('home.browseHint')}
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
  // Same size, centered, with calm space around: the two actions and nothing else.
  actions: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
});
