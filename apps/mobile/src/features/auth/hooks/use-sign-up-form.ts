import { signUpRequestSchema } from '@echodump/contracts';
import { getCalendars } from 'expo-localization';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { resolveLocale } from '../../../i18n/resolve-locale';
import { getErrorTranslationKey } from '../../../shared/api/api-error';
import type { AuthSession } from '../../../shared/auth/auth-session';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { getFieldErrorKeys } from '../field-errors';

type Field = 'name' | 'email' | 'password' | 'confirmPassword';

const DEFAULT_TIMEZONE = 'America/Sao_Paulo';

function getPasswordErrorKey(code: string) {
  return code === 'too_big' ? 'auth.passwordTooLong' : 'auth.passwordTooShort';
}

/** State and actions of the sign-up form. Timezone and language come from the device. */
export function useSignUpForm(session: Pick<AuthSession, 'signUp'> = authSession) {
  const { t, i18n } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(): Promise<void> {
    const parsed = signUpRequestSchema.safeParse({
      name,
      email: email.trim(),
      password,
      timezone: getCalendars()[0].timeZone ?? DEFAULT_TIMEZONE,
      locale: resolveLocale([i18n.language]),
    });
    // Checked on the device only: the API never sees the confirmation.
    const isMismatch = confirmPassword !== password;
    if (!parsed.success || isMismatch) {
      const keys = parsed.success
        ? {}
        : getFieldErrorKeys(parsed.error, {
            name: 'auth.nameRequired',
            email: 'auth.emailInvalid',
            password: getPasswordErrorKey,
          } as const);
      setFieldErrors({
        ...(keys.name && { name: t(keys.name) }),
        ...(keys.email && { email: t(keys.email) }),
        ...(keys.password && { password: t(keys.password) }),
        ...(isMismatch && { confirmPassword: t('auth.passwordMismatch') }),
      });
      return;
    }
    setFieldErrors({});
    setFormError(undefined);
    setIsSubmitting(true);
    try {
      await session.signUp(parsed.data);
    } catch (error) {
      setFormError(t(getErrorTranslationKey(error)));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    fieldErrors,
    formError,
    isSubmitting,
    submit,
  };
}
