import { Button, PasswordField, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ActionSheet } from '../../../shared/sheet/action-sheet';
import { useDeleteAccount } from '../hooks/use-delete-account';
import { FormError } from './form-error';

interface DeleteAccountSheetProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * The account's end (asked by the maintainer on 2026-12-04, required by the App Store): what
 * goes, a nudge to export first, the password typed again, one button. Closing the sheet
 * forgets what was typed.
 */
export function DeleteAccountSheet({ visible, onClose }: DeleteAccountSheetProps) {
  const { t } = useTranslation();
  const form = useDeleteAccount();
  const submit = () => void form.run();
  const close = () => {
    form.reset();
    onClose();
  };
  return (
    <ActionSheet
      visible={visible}
      title={t('auth.deleteAccount')}
      onClose={close}
      testID="delete-account-sheet"
    >
      <View style={styles.body}>
        <Text tone="muted">{t('auth.deleteAccountHint')}</Text>
        <PasswordField
          testID="delete-account-password"
          label={t('auth.password')}
          showLabel={t('auth.showPassword')}
          hideLabel={t('auth.hidePassword')}
          value={form.password}
          onChangeText={form.setPassword}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <FormError message={form.error} />
        <Button
          testID="delete-account-confirm"
          label={t('auth.deleteAccountConfirm')}
          onPress={submit}
          disabled={form.isDeleting}
        />
      </View>
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12 },
});
