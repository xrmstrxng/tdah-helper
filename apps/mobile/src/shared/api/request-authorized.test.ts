import type { AuthSession } from '../auth/auth-session';
import { requestAuthorized } from './request-authorized';

function problem(status: number, code: string): Response {
  return new Response(JSON.stringify({ code }), {
    status,
    headers: { 'content-type': 'application/problem+json' },
  });
}

function ok(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200 });
}

function fakeSession(): jest.Mocked<Pick<AuthSession, 'loadAccessToken' | 'refreshAccessToken'>> {
  return {
    loadAccessToken: jest.fn(() => Promise.resolve('old-token')),
    refreshAccessToken: jest.fn(() => Promise.resolve('new-token')),
  };
}

describe('requestAuthorized', () => {
  const fetchMock = jest.fn<Promise<Response>, Parameters<typeof fetch>>();

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('sends the access token', async () => {
    fetchMock.mockResolvedValueOnce(ok({ id: 1 }));
    const session = fakeSession();
    await expect(requestAuthorized(session as unknown as AuthSession, '/v1/me')).resolves.toEqual({
      id: 1,
    });
    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.headers).toMatchObject({ authorization: 'Bearer old-token' });
  });

  it('refreshes once and retries once after SESSION_EXPIRED', async () => {
    fetchMock
      .mockResolvedValueOnce(problem(401, 'SESSION_EXPIRED'))
      .mockResolvedValueOnce(ok({ id: 1 }));
    const session = fakeSession();
    await expect(requestAuthorized(session as unknown as AuthSession, '/v1/me')).resolves.toEqual({
      id: 1,
    });
    expect(session.refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[1]?.[1]?.headers).toMatchObject({
      authorization: 'Bearer new-token',
    });
  });

  it('gives up after the retry fails too', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(problem(401, 'SESSION_EXPIRED')));
    const session = fakeSession();
    await expect(
      requestAuthorized(session as unknown as AuthSession, '/v1/me'),
    ).rejects.toMatchObject({
      code: 'SESSION_EXPIRED',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not refresh for other errors', async () => {
    fetchMock.mockResolvedValueOnce(problem(403, 'FORBIDDEN'));
    const session = fakeSession();
    await expect(
      requestAuthorized(session as unknown as AuthSession, '/v1/x'),
    ).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(session.refreshAccessToken).not.toHaveBeenCalled();
  });

  it('reports a network failure as NETWORK_ERROR', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(
      requestAuthorized(fakeSession() as unknown as AuthSession, '/v1/me'),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
  });
});
