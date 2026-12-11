import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { betterAuth } from 'better-auth';
import { bearer, jwt } from 'better-auth/plugins';
import { v7 as uuidv7 } from 'uuid';
import type { Env } from '../../shared/config/env.js';
import type { Db } from '../../shared/db/database.js';
import {
  authAccounts,
  authJwks,
  authSessions,
  authVerifications,
  users,
} from '../../shared/db/schema/index.js';
import { hashPassword, isPasswordValid } from './password-hashing.js';

const DAY_SECONDS = 24 * 60 * 60;
export const ACCESS_TOKEN_LIFETIME = '15m';

export interface AuthLifecycle {
  /** Runs after a user row is created, before sign-up returns. */
  onUserCreated: (userId: string) => Promise<void>;
  /** Runs once the password checked out, right before the user row and all under it go. */
  onUserDeleting: (userId: string) => Promise<void>;
}

/**
 * Better Auth used as a library (ADR 0026): its HTTP handler is never mounted, our
 * controllers call `auth.api.*` so responses keep our validation, errors and docs.
 */
export function createBetterAuth(env: Env, db: Db, lifecycle: AuthLifecycle) {
  return betterAuth({
    appName: 'rec.to',
    baseURL: env.API_PUBLIC_URL,
    basePath: '/v1/auth',
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: users,
        session: authSessions,
        account: authAccounts,
        verification: authVerifications,
        jwks: authJwks,
      },
    }),
    advanced: { database: { generateId: () => uuidv7() } },
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      password: { hash: hashPassword, verify: isPasswordValid },
    },
    user: {
      additionalFields: {
        timezone: { type: 'string', required: true, input: true },
        locale: { type: 'string', required: true, input: true },
      },
      // The account goes with the password typed again (docs/architecture/security.md,
      // "Account deletion"): the files first, in the hook; the rows by cascade.
      deleteUser: {
        enabled: true,
        beforeDelete: (user) => lifecycle.onUserDeleting(user.id),
      },
    },
    session: { expiresIn: 7 * DAY_SECONDS, updateAge: DAY_SECONDS },
    // @nestjs/throttler limits the auth routes instead.
    rateLimit: { enabled: false },
    telemetry: { enabled: false },
    databaseHooks: {
      user: { create: { after: (user) => lifecycle.onUserCreated(user.id) } },
    },
    plugins: [
      bearer(),
      jwt({
        jwt: {
          issuer: env.API_PUBLIC_URL,
          audience: env.API_PUBLIC_URL,
          expirationTime: ACCESS_TOKEN_LIFETIME,
          // `sub` (the user ID) is all the API needs; keep personal data out of tokens.
          definePayload: () => ({}),
        },
      }),
    ],
  });
}

export type BetterAuth = ReturnType<typeof createBetterAuth>;

/** Injection token for the Better Auth instance. */
export const BETTER_AUTH = Symbol('BETTER_AUTH');
