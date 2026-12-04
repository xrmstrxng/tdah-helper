import type {
  AuthSession as ApiSession,
  DeleteAccountRequest,
  SignInRequest,
  SignUpRequest,
} from '@recto/contracts';
import { ApiError, NETWORK_ERROR } from '../api/api-error';
import type { AuthApi } from './auth-api';
import { AuthSession } from './auth-session';
import type { StoredSession } from './stored-session';

const NOW = Date.parse('2026-10-14T12:00:00Z');
const user = {
  id: '0192f5c4-7d1e-7b31-9a51-1d2c3e4f5a6b',
  email: 'ana@example.com',
  name: 'Ana',
  timezone: 'America/Sao_Paulo',
  locale: 'pt-BR' as const,
};

function apiSession(accessToken: string, expiresInMs = 15 * 60_000): ApiSession {
  return {
    user,
    sessionToken: 'session-1',
    accessToken,
    accessTokenExpiresAt: new Date(NOW + expiresInMs).toISOString(),
  };
}

function setup(stored?: StoredSession) {
  let saved = stored;
  const api: jest.Mocked<AuthApi> = {
    signUp: jest.fn((_request: SignUpRequest) => Promise.resolve(apiSession('access-1'))),
    signIn: jest.fn((_request: SignInRequest) => Promise.resolve(apiSession('access-1'))),
    refresh: jest.fn((_sessionToken: string) => Promise.resolve(apiSession('access-2'))),
    signOut: jest.fn((_sessionToken: string) => Promise.resolve()),
    deleteAccount: jest.fn((_request: DeleteAccountRequest) => Promise.resolve()),
  };
  const storage = {
    loadStoredSession: jest.fn(() => Promise.resolve(saved)),
    saveStoredSession: jest.fn((session: StoredSession) => {
      saved = session;
      return Promise.resolve();
    }),
    clearStoredSession: jest.fn(() => {
      saved = undefined;
      return Promise.resolve();
    }),
  };
  const session = new AuthSession({ api, storage, now: () => NOW });
  return { session, api, storage, getSaved: () => saved };
}

describe('AuthSession', () => {
  it('starts signed out when nothing is stored', async () => {
    const { session } = setup();
    await session.restore();
    expect(session.getState()).toEqual({ status: 'signed-out' });
  });

  it('stays signed in after a restart without touching the network', async () => {
    const { session, api } = setup({ sessionToken: 'session-1', user });
    await session.restore();
    expect(session.getState()).toEqual({ status: 'signed-in', user });
    expect(api.refresh).not.toHaveBeenCalled();
  });

  it('stores the session token, never the access token', async () => {
    const { session, getSaved } = setup();
    await session.signIn({ email: user.email, password: 'secret password' });
    expect(getSaved()).toEqual({ sessionToken: 'session-1', user });
    expect(JSON.stringify(getSaved())).not.toContain('access-1');
  });

  it('reuses a valid access token', async () => {
    const { session, api } = setup();
    await session.signIn({ email: user.email, password: 'secret password' });
    expect(await session.loadAccessToken()).toBe('access-1');
    expect(api.refresh).not.toHaveBeenCalled();
  });

  it('refreshes after a restart, when no access token is in memory', async () => {
    const { session, api } = setup({ sessionToken: 'session-1', user });
    await session.restore();
    expect(await session.loadAccessToken()).toBe('access-2');
    expect(api.refresh).toHaveBeenCalledWith('session-1');
  });

  it('refreshes a token that is about to expire', async () => {
    const { session, api } = setup();
    api.signIn.mockResolvedValueOnce(apiSession('almost-expired', 10_000));
    await session.signIn({ email: user.email, password: 'secret password' });
    expect(await session.loadAccessToken()).toBe('access-2');
  });

  it('shares one refresh between concurrent callers', async () => {
    const { session, api } = setup({ sessionToken: 'session-1', user });
    await session.restore();
    await Promise.all([session.loadAccessToken(), session.loadAccessToken()]);
    expect(api.refresh).toHaveBeenCalledTimes(1);
  });

  it('signs out when the session expired', async () => {
    const { session, api, getSaved } = setup({ sessionToken: 'session-1', user });
    api.refresh.mockRejectedValueOnce(new ApiError('SESSION_EXPIRED', 401));
    await session.restore();
    await expect(session.loadAccessToken()).rejects.toMatchObject({ code: 'SESSION_EXPIRED' });
    expect(session.getState()).toEqual({ status: 'signed-out' });
    expect(getSaved()).toBeUndefined();
  });

  it('stays signed in when a refresh fails because the device is offline', async () => {
    const { session, api } = setup({ sessionToken: 'session-1', user });
    api.refresh.mockRejectedValueOnce(new ApiError(NETWORK_ERROR));
    await session.restore();
    await expect(session.loadAccessToken()).rejects.toMatchObject({ code: NETWORK_ERROR });
    expect(session.getState()).toEqual({ status: 'signed-in', user });
  });

  it('signs out locally even when the API cannot be reached', async () => {
    const { session, api, getSaved } = setup();
    await session.signIn({ email: user.email, password: 'secret password' });
    api.signOut.mockRejectedValueOnce(new ApiError(NETWORK_ERROR));
    await session.signOut();
    expect(session.getState()).toEqual({ status: 'signed-out' });
    expect(getSaved()).toBeUndefined();
    expect(api.signOut).toHaveBeenCalledWith('session-1');
  });

  it('notifies subscribers on every change', async () => {
    const { session } = setup();
    const listener = jest.fn();
    session.subscribe(listener);
    await session.restore();
    await session.signIn({ email: user.email, password: 'secret password' });
    expect(listener).toHaveBeenCalledTimes(2);
  });
  describe('deleteAccount', () => {
    it('sends the session token and the password, then ends the session like a sign-out', async () => {
      const { session, api, getSaved } = setup({ sessionToken: 'session-1', user });
      await session.restore();
      await session.deleteAccount('correct horse');
      expect(api.deleteAccount).toHaveBeenCalledWith({
        sessionToken: 'session-1',
        password: 'correct horse',
      });
      expect(session.getState()).toEqual({ status: 'signed-out' });
      expect(getSaved()).toBeUndefined();
    });

    it('keeps the session when the API says no (wrong password, offline)', async () => {
      const { session, api } = setup({ sessionToken: 'session-1', user });
      await session.restore();
      api.deleteAccount.mockRejectedValueOnce(new ApiError('INVALID_CREDENTIALS', 401));
      await expect(session.deleteAccount('nope')).rejects.toBeInstanceOf(ApiError);
      expect(session.getState()).toEqual({ status: 'signed-in', user });
    });
  });
});
