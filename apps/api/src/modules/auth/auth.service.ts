import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  supportedLocaleSchema,
  type AuthSession,
  type Me,
  type SyncCredentials,
  type signInRequestSchema,
  type signUpRequestSchema,
} from '@recto/contracts';
import { APIError } from 'better-auth';
import { decodeJwt } from 'jose';
import type { z } from 'zod';
import { AuthRepository } from './auth.repository.js';
import { ENV, type Env } from '../../shared/config/env.js';
import { BETTER_AUTH, type BetterAuth } from './better-auth.js';
import { callBetterAuth } from './better-auth-errors.js';

/** Must match client_auth.audience in infra/powersync/service.yaml. */
const SYNC_TOKEN_AUDIENCE = 'powersync';

type SignUpInput = z.output<typeof signUpRequestSchema>;
type SignInInput = z.output<typeof signInRequestSchema>;

interface BetterAuthUser {
  id: string;
  email: string;
  name: string;
  timezone?: unknown;
  locale?: unknown;
}

function toMe(user: BetterAuthUser): Me {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    timezone: typeof user.timezone === 'string' ? user.timezone : 'America/Sao_Paulo',
    locale: supportedLocaleSchema.catch('en').parse(user.locale),
  };
}

function toBearerHeaders(sessionToken: string): Headers {
  return new Headers({ authorization: `Bearer ${sessionToken}` });
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(BETTER_AUTH) private readonly auth: BetterAuth,
    @Inject(ENV) private readonly env: Env,
    private readonly repository: AuthRepository,
  ) {}

  async loadMe(userId: string): Promise<Me> {
    const user = await this.repository.findUserById(userId);
    // A valid token for a user that no longer exists.
    if (!user) throw new AppError('UNAUTHENTICATED');
    return toMe(user);
  }

  async signUp(input: SignUpInput): Promise<AuthSession> {
    const result = await callBetterAuth(() => this.auth.api.signUpEmail({ body: input }));
    // autoSignIn is on, so a session token always comes back.
    return this.createAuthSession(result.token ?? '', result.user);
  }

  async signIn(input: SignInInput): Promise<AuthSession> {
    const result = await callBetterAuth(() => this.auth.api.signInEmail({ body: input }));
    return this.createAuthSession(result.token, result.user);
  }

  /** A new access token for a live session. Also extends the session (at most once a day). */
  async refresh(sessionToken: string): Promise<AuthSession> {
    const session = await callBetterAuth(() =>
      this.auth.api.getSession({ headers: toBearerHeaders(sessionToken) }),
    );
    if (!session) throw new AppError('SESSION_EXPIRED');
    return this.createAuthSession(sessionToken, session.user);
  }

  /** Ends the session. Signing out of a session that already ended is not an error. */
  async signOut(sessionToken: string): Promise<void> {
    try {
      await this.auth.api.signOut({ headers: toBearerHeaders(sessionToken) });
    } catch (error) {
      // Better Auth rejects a session that expired or was already revoked: nothing to end.
      if (!(error instanceof APIError)) throw error;
    }
  }

  /**
   * Deletes the account: Better Auth checks the password typed again, the lifecycle hook
   * removes the files, the user row goes and every table cascades from it, sessions included.
   */
  async deleteAccount(sessionToken: string, password: string): Promise<void> {
    await callBetterAuth(() =>
      this.auth.api.deleteUser({ body: { password }, headers: toBearerHeaders(sessionToken) }),
    );
  }

  /**
   * A token only PowerSync accepts (audience `powersync`), signed with the same keys as access
   * tokens. PowerSync requires `iat`, which Better Auth only sets when given.
   */
  async issueSyncCredentials(userId: string): Promise<SyncCredentials> {
    const issuedAt = Math.floor(Date.now() / 1000);
    const { token } = await this.auth.api.signJWT({
      body: { payload: { sub: userId, aud: SYNC_TOKEN_AUDIENCE, iat: issuedAt } },
    });
    const { exp = issuedAt } = decodeJwt(token);
    return {
      endpoint: this.env.POWERSYNC_URL,
      token,
      expiresAt: new Date(exp * 1000).toISOString(),
    };
  }

  /** Public keys that verify access and sync tokens, for PowerSync's `jwks_uri`. */
  loadPublicKeys(): Promise<unknown> {
    return this.auth.api.getJwks();
  }

  private async createAuthSession(
    sessionToken: string,
    user: BetterAuthUser,
  ): Promise<AuthSession> {
    const accessToken = await this.issueAccessToken(sessionToken);
    const { exp = 0 } = decodeJwt(accessToken);
    return {
      user: toMe(user),
      sessionToken,
      accessToken,
      accessTokenExpiresAt: new Date(exp * 1000).toISOString(),
    };
  }

  private async issueAccessToken(sessionToken: string): Promise<string> {
    const { token } = await callBetterAuth(() =>
      this.auth.api.getToken({ headers: toBearerHeaders(sessionToken) }),
    );
    return token;
  }
}
