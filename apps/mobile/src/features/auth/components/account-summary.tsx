import { Button, Text } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { useAuthState } from '../../../shared/auth/use-auth-state';
import { useSyncState } from '../../../shared/sync/use-sync-state';

/** Who is signed in, and the way out. Lives in Browse until a settings screen exists. */
export function AccountSummary() {
  const { t } = useTranslation();
  const state = useAuthState();
  const { pendingChanges } = useSyncState();
  if (state.status !== 'signed-in') return null;
  return (
    <View style={styles.container}>
      <Text tone="muted">{t('auth.signedInAs', { email: state.user.email })}</Text>
      {/* Signing out erases this device's data, including changes not synced yet. */}
      {pendingChanges > 0 ? (
        <Text variant="caption" font="bodyStrong">
          {t('auth.signOutLosesChanges', { count: pendingChanges })}
        </Text>
      ) : null}
      <Button
        label={t('auth.signOut')}
        variant="quiet"
        onPress={() => {
          void authSession.signOut();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4, padding: 24 },
});
