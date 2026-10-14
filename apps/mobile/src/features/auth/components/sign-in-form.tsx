import { Button, PasswordField, TextField } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSignInForm } from '../hooks/use-sign-in-form';
import { AuthScreen } from './auth-screen';
import { FormError } from './form-error';

export function SignInForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useSignInForm();
  const submit = () => void form.submit();

  return (
    <AuthScreen title={t('auth.signInTitle')}>
      <TextField
        label={t('auth.email')}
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
        showLabel={t('auth.showPassword')}
        hideLabel={t('auth.hidePassword')}
        value={form.password}
        onChangeText={form.setPassword}
        error={form.fieldErrors.password}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <FormError message={form.formError} />
      <Button label={t('auth.signIn')} onPress={submit} disabled={form.isSubmitting} />
      <Button
        label={t('auth.goToSignUp')}
        testID="sign-in-go-to-sign-up"
        variant="quiet"
        onPress={() => {
          router.replace('/sign-up');
        }}
      />
    </AuthScreen>
  );
}
