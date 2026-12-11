import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getErrorTranslationKey } from '../../../shared/api/api-error';
import type { AuthSession } from '../../../shared/auth/auth-session';
import { authSession } from '../../../shared/auth/auth-session-instance';

/**
 * "Delete account": the password typed again, one request, then the session ends and the
 * router guard leaves for sign-in. A refusal (wrong password, offline) stays on the sheet.
 */
export function useDeleteAccount(session: Pick<AuthSession, 'deleteAccount'> = authSession) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [isDeleting, setIsDeleting] = useState(false);

  async function run(): Promise<void> {
    if (password === '') {
      setError(t('auth.passwordRequired'));
      return;
    }
    setError(undefined);
    setIsDeleting(true);
    try {
      await session.deleteAccount(password);
    } catch (caught) {
      setError(t(getErrorTranslationKey(caught)));
    } finally {
      setIsDeleting(false);
    }
  }

  const reset = () => {
    setPassword('');
    setError(undefined);
  };

  return { password, setPassword, error, isDeleting, run, reset };
}
