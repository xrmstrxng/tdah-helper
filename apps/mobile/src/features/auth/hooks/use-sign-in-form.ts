import { signInRequestSchema } from '@echodump/contracts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getErrorTranslationKey } from '../../../shared/api/api-error';
import type { AuthSession } from '../../../shared/auth/auth-session';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { getFieldErrorKeys } from '../field-errors';

type Field = 'email' | 'password';

/** State and actions of the sign-in form. On success the router guard leaves the screen. */
export function useSignInForm(session: Pick<AuthSession, 'signIn'> = authSession) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(): Promise<void> {
    const parsed = signInRequestSchema.safeParse({ email: email.trim(), password });
    if (!parsed.success) {
      const keys = getFieldErrorKeys(parsed.error, {
        email: 'auth.emailInvalid',
        password: 'auth.passwordRequired',
      } as const);
      setFieldErrors({
        ...(keys.email && { email: t(keys.email) }),
        ...(keys.password && { password: t(keys.password) }),
      });
      return;
    }
    setFieldErrors({});
    setFormError(undefined);
    setIsSubmitting(true);
    try {
      await session.signIn(parsed.data);
    } catch (error) {
      setFormError(t(getErrorTranslationKey(error)));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    fieldErrors,
    formError,
    isSubmitting,
    submit,
  };
}
