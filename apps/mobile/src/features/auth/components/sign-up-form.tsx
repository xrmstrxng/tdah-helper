import { Button, PasswordField, TextField } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSignUpForm } from '../hooks/use-sign-up-form';
import { AuthScreen } from './auth-screen';
import { FormError } from './form-error';

export function SignUpForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useSignUpForm();
  const submit = () => void form.submit();

  return (
    <AuthScreen title={t('auth.signUpTitle')} subtitle={t('auth.signUpSubtitle')}>
      <TextField
        label={t('auth.name')}
        testID="sign-up-name"
        value={form.name}
        onChangeText={form.setName}
        error={form.fieldErrors.name}
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
      />
      <TextField
        label={t('auth.email')}
        testID="sign-up-email"
        value={form.email}
        onChangeText={form.setEmail}
        error={form.fieldErrors.email}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <PasswordField
        label={t('auth.password')}
        testID="sign-up-password"
        showLabel={t('auth.showPassword')}
        hideLabel={t('auth.hidePassword')}
        value={form.password}
        onChangeText={form.setPassword}
        error={form.fieldErrors.password}
        hint={t('auth.passwordHint')}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
      />
      <PasswordField
        label={t('auth.confirmPassword')}
        testID="sign-up-confirm-password"
        showLabel={t('auth.showPassword')}
        hideLabel={t('auth.hidePassword')}
        value={form.confirmPassword}
        onChangeText={form.setConfirmPassword}
        error={form.fieldErrors.confirmPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <FormError message={form.formError} />
      <Button
        label={t('auth.signUp')}
        testID="sign-up-submit"
        onPress={submit}
        disabled={form.isSubmitting}
      />
      <Button
        label={t('auth.goToSignIn')}
        variant="quiet"
        onPress={() => {
          router.replace('/sign-in');
        }}
      />
    </AuthScreen>
  );
}
