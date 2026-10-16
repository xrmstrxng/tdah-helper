import { useAuthState } from './use-auth-state';

/** Users' default timezone (data model), until the signed-in user is known. */
const DEFAULT_TIME_ZONE = 'America/Sao_Paulo';

/** The timezone all date math uses (scheduling rule 4): the account's, not the device's. */
export function useUserTimeZone(): string {
  const auth = useAuthState();
  return auth.status === 'signed-in' ? auth.user.timezone : DEFAULT_TIME_ZONE;
}
