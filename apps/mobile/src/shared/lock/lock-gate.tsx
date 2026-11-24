import { Button, Text, useTheme } from '@recto/ui';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { canUseDeviceLock } from './device-auth';
import { unlockSession } from './unlock-session';

/** Shows its content only when not hidden; otherwise a calm screen with "Unlock" (rule 2). */
export function LockGate({ hidden, children }: { hidden: boolean; children: ReactNode }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  if (!hidden) return children;
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]} testID="lock-gate">
      <Text variant="title" accessibilityRole="header">
        {t('lock.lockedTitle')}
      </Text>
      <Text tone="muted">{t('lock.lockedHint')}</Text>
      <Button
        testID="lock-unlock"
        label={t('lock.unlock')}
        variant="accent"
        onPress={() =>
          void (async () => {
            if (!(await canUseDeviceLock())) {
              setFailed(true);
              return;
            }
            setFailed(!(await unlockSession(t('lock.prompt'))));
          })()
        }
      />
      {failed ? (
        <Text tone="muted" variant="caption" accessibilityRole="alert">
          {t('lock.failed')}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 16, justifyContent: 'center', alignItems: 'flex-start' },
});
