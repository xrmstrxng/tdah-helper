import { Button } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { usePreferences } from '../../../shared/preferences/use-preferences';

/** "Hard day?" on Home, only when the user turned the mode on (rule 23: off by default). */
export function HardDayLink() {
  const { t } = useTranslation();
  const router = useRouter();
  const { preferences } = usePreferences();
  if (!preferences.hard_day_mode) return null;
  return (
    <Button
      testID="hard-day"
      label={t('comfort.hardDay')}
      variant="quiet"
      size="small"
      style={styles.link}
      onPress={() => {
        router.push('/comfort');
      }}
    />
  );
}

const styles = StyleSheet.create({
  // Centered under the mood faces, like the calendar link.
  link: { alignSelf: 'center' },
});
