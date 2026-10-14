import { Button, TextField } from '@echodump/ui';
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
        value={form.name}
        onChangeText={form.setName}
        error={form.fieldErrors.name}
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
      />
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
      <TextField
        label={t('auth.password')}
        value={form.password}
        onChangeText={form.setPassword}
        error={form.fieldErrors.password}
        hint={t('auth.passwordHint')}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <FormError message={form.formError} />
      <Button label={t('auth.signUp')} onPress={submit} disabled={form.isSubmitting} />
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
