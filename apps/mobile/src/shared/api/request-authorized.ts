import type { AuthSession } from '../auth/auth-session';
import { isApiError } from './api-error';
import { requestJson } from './request-json';

type Options = Omit<NonNullable<Parameters<typeof requestJson>[1]>, 'accessToken'>;

/**
 * An API call as the signed-in user. If the API says the access token expired, refreshes
 * once and retries once. A second SESSION_EXPIRED signs the user out (AuthSession does it),
 * which sends the app back to the sign-in screen.
 */
export async function requestAuthorized<T>(
  session: AuthSession,
  path: string,
  options: Options = {},
): Promise<T> {
  try {
    return await requestJson<T>(path, { ...options, accessToken: await session.loadAccessToken() });
  } catch (error) {
    if (!isApiError(error, 'SESSION_EXPIRED')) throw error;
    const accessToken = await session.refreshAccessToken();
    return requestJson<T>(path, { ...options, accessToken });
  }
}
