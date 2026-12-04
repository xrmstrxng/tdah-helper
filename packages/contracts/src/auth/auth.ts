import { z } from 'zod';

export const supportedLocaleSchema = z.enum(['en', 'pt-BR']);
export type SupportedLocale = z.infer<typeof supportedLocaleSchema>;

function isIanaTimezone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** An IANA timezone such as `America/Sao_Paulo`. */
export const timezoneSchema = z.string().min(1).max(64).refine(isIanaTimezone, {
  message: 'Expected an IANA timezone such as America/Sao_Paulo',
});

export const emailSchema = z
  .email()
  .max(254)
  .transform((email) => email.toLowerCase());

/** Length only: long passphrases beat composition rules. */
export const passwordSchema = z.string().min(8).max(128);

export const signUpRequestSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().trim().min(1).max(100),
  timezone: timezoneSchema,
  locale: supportedLocaleSchema,
});
export type SignUpRequest = z.input<typeof signUpRequestSchema>;

export const signInRequestSchema = z.object({
  email: emailSchema,
  // No length rule here: a wrong password must look like any other wrong password.
  password: z.string().min(1).max(1024),
});
export type SignInRequest = z.input<typeof signInRequestSchema>;

export const meSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
  timezone: z.string(),
  locale: supportedLocaleSchema,
});
export type Me = z.infer<typeof meSchema>;

/** Returned by sign-up, sign-in and refresh (ADR 0026). */
export const authSessionSchema = z.object({
  user: meSchema,
  /** Long-lived and revocable. Only sent to /v1/auth/refresh and /v1/auth/sign-out. */
  sessionToken: z.string(),
  /** Short-lived JWT for `Authorization: Bearer` on every other route. */
  accessToken: z.string(),
  accessTokenExpiresAt: z.iso.datetime(),
});
export type AuthSession = z.infer<typeof authSessionSchema>;

/** Body of /v1/auth/refresh and /v1/auth/sign-out. */
export const sessionTokenRequestSchema = z.object({
  sessionToken: z.string().min(1).max(512),
});
export type SessionTokenRequest = z.infer<typeof sessionTokenRequestSchema>;
/**
 * Body of /v1/auth/delete-account: the session token proves who is asking (like refresh), the
 * password typed again proves it is them.
 */
export const deleteAccountRequestSchema = z.object({
  sessionToken: z.string().min(1).max(512),
  // No length rule here: a wrong password must look like any other wrong password.
  password: z.string().min(1).max(1024),
});
export type DeleteAccountRequest = z.infer<typeof deleteAccountRequestSchema>;
