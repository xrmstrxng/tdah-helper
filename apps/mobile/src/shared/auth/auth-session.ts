import type { AuthSession as ApiSession, Me, SignInRequest, SignUpRequest } from '@recto/contracts';
import { ApiError, isApiError } from '../api/api-error';
import type { AuthApi } from './auth-api';
import type { SessionStorage } from './stored-session';

export type AuthState =
  { status: 'restoring' } | { status: 'signed-out' } | { status: 'signed-in'; user: Me };

interface AccessToken {
  value: string;
  expiresAt: number;
}

interface Dependencies {
  api: AuthApi;
  storage: SessionStorage;
  now: () => number;
}

// Refresh a little early so a token never expires between the check and the request.
const EXPIRY_MARGIN_MS = 30_000;

/**
 * The signed-in state of the app (ADR 0026). The session token is stored; the access token
 * lives in memory and is refreshed on demand. Being offline never signs anyone out: only a
 * SESSION_EXPIRED answer from the API does.
 */
export class AuthSession {
  private state: AuthState = { status: 'restoring' };
  private sessionToken: string | undefined;
  private accessToken: AccessToken | undefined;
  private pendingRefresh: Promise<string> | undefined;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly deps: Dependencies) {}

  getState(): AuthState {
    return this.state;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Called once at startup. Signed in immediately from storage; the network is optional. */
  async restore(): Promise<void> {
    const stored = await this.deps.storage.loadStoredSession();
    if (!stored) {
      this.setState({ status: 'signed-out' });
      return;
    }
    this.sessionToken = stored.sessionToken;
    this.setState({ status: 'signed-in', user: stored.user });
  }

  async signUp(request: SignUpRequest): Promise<void> {
    await this.startSession(await this.deps.api.signUp(request));
  }

  async signIn(request: SignInRequest): Promise<void> {
    await this.startSession(await this.deps.api.signIn(request));
  }

  /** Ends the session locally even when the API cannot be reached. */
  async signOut(): Promise<void> {
    const sessionToken = this.sessionToken;
    await this.endSession();
    if (!sessionToken) return;
    try {
      await this.deps.api.signOut(sessionToken);
    } catch {
      // Offline or already ended: the session expires on its own within 7 days.
    }
  }

  /**
   * Deletes the account on the server (the password typed again), then ends the session here,
   * which clears this device like a sign-out. Unlike sign-out, nothing happens offline or on a
   * wrong password: the API has to say yes first.
   */
  async deleteAccount(password: string): Promise<void> {
    if (!this.sessionToken) throw new ApiError('SESSION_EXPIRED');
    await this.deps.api.deleteAccount({ sessionToken: this.sessionToken, password });
    await this.endSession();
  }

  /** A valid access token, refreshing it once when needed. Throws ApiError on failure. */
  async loadAccessToken(): Promise<string> {
    if (this.accessToken && this.accessToken.expiresAt - EXPIRY_MARGIN_MS > this.deps.now()) {
      return this.accessToken.value;
    }
    return this.refreshAccessToken();
  }

  /** Forces a refresh, sharing one request between concurrent callers. */
  refreshAccessToken(): Promise<string> {
    this.pendingRefresh ??= this.requestRefresh().finally(() => {
      this.pendingRefresh = undefined;
    });
    return this.pendingRefresh;
  }

  private async requestRefresh(): Promise<string> {
    if (!this.sessionToken) throw new ApiError('SESSION_EXPIRED');
    try {
      const session = await this.deps.api.refresh(this.sessionToken);
      await this.startSession(session);
      return session.accessToken;
    } catch (error) {
      if (isApiError(error, 'SESSION_EXPIRED')) await this.endSession();
      throw error;
    }
  }

  private async startSession(session: ApiSession): Promise<void> {
    this.sessionToken = session.sessionToken;
    this.accessToken = {
      value: session.accessToken,
      expiresAt: Date.parse(session.accessTokenExpiresAt),
    };
    await this.deps.storage.saveStoredSession({
      sessionToken: session.sessionToken,
      user: session.user,
    });
    this.setState({ status: 'signed-in', user: session.user });
  }

  private async endSession(): Promise<void> {
    this.sessionToken = undefined;
    this.accessToken = undefined;
    await this.deps.storage.clearStoredSession();
    this.setState({ status: 'signed-out' });
  }

  private setState(state: AuthState): void {
    this.state = state;
    for (const listener of this.listeners) listener();
  }
}
