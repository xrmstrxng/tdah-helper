import { Button, Text } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { useAuthState } from '../../../shared/auth/use-auth-state';
import { useSyncState } from '../../../shared/sync/use-sync-state';
import { DeleteAccountSheet } from './delete-account-sheet';

/** Who is signed in, the way out, and the account's end. Shown at the top of Profile. */
export function AccountSummary() {
  const { t } = useTranslation();
  const state = useAuthState();
  const { pendingChanges } = useSyncState();
  const [isDeleting, setIsDeleting] = useState(false);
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
      <Button
        testID="delete-account"
        label={t('auth.deleteAccount')}
        variant="quiet"
        size="small"
        onPress={() => {
          setIsDeleting(true);
        }}
      />
      <DeleteAccountSheet
        visible={isDeleting}
        onClose={() => {
          setIsDeleting(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4, alignItems: 'flex-start' },
});
