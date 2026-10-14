import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@echodump/contracts';
import { createLocalJWKSet, errors, jwtVerify } from 'jose';
import { ENV, type Env } from '../../shared/config/env.js';
import { BETTER_AUTH, type BetterAuth } from './better-auth.js';

type KeySet = ReturnType<typeof createLocalJWKSet>;

/**
 * Verifies access tokens locally against the signing keys Better Auth stores, so a request
 * never needs a database round trip for authentication once the keys are cached.
 */
@Injectable()
export class AccessTokenVerifier {
  private keySet: KeySet | undefined;

  constructor(
    @Inject(BETTER_AUTH) private readonly auth: BetterAuth,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** Returns the user ID (`sub`) of a valid token. */
  async verify(token: string): Promise<string> {
    try {
      return await this.verifyWithKeySet(token, await this.getKeySet());
    } catch (error) {
      // A key created after the cache was filled (first sign-up, key rotation): refresh once.
      if (!(error instanceof errors.JWKSNoMatchingKey)) throw this.toAppError(error);
    }
    try {
      return await this.verifyWithKeySet(token, await this.loadKeySet());
    } catch (error) {
      throw this.toAppError(error);
    }
  }

  private async verifyWithKeySet(token: string, keySet: KeySet): Promise<string> {
    const { payload } = await jwtVerify(token, keySet, {
      issuer: this.env.API_PUBLIC_URL,
      audience: this.env.API_PUBLIC_URL,
      algorithms: ['EdDSA'],
    });
    if (!payload.sub) throw new AppError('UNAUTHENTICATED');
    return payload.sub;
  }

  private async getKeySet(): Promise<KeySet> {
    return this.keySet ?? (await this.loadKeySet());
  }

  private async loadKeySet(): Promise<KeySet> {
    const jwks = await this.auth.api.getJwks();
    this.keySet = createLocalJWKSet(jwks);
    return this.keySet;
  }

  private toAppError(error: unknown): AppError {
    if (error instanceof AppError) return error;
    // An expired token is the normal signal for the client to refresh once.
    if (error instanceof errors.JWTExpired) return new AppError('SESSION_EXPIRED');
    return new AppError('UNAUTHENTICATED', { cause: error });
  }
}
