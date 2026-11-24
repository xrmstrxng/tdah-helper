import { z } from 'zod';

const booleanFlag = z.enum(['true', 'false']).transform((value) => value === 'true');

const commaSeparatedList = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  );

/** Every environment variable the API reads. Documented in docs/guides/self-hosting.md. */
export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    CORS_ORIGINS: commaSeparatedList,
    API_DOCS_ENABLED: booleanFlag.optional(),
    /** Public base URL of this API. Issuer and audience of access tokens. */
    API_PUBLIC_URL: z.url().default('http://localhost:3000'),
    /** Where devices reach the PowerSync service. Returned by POST /v1/sync/token. */
    POWERSYNC_URL: z.url().default('http://localhost:8080'),
    /** Signs sessions and encrypts the access token signing keys. At least 32 characters. */
    BETTER_AUTH_SECRET: z.string().min(32),
    /** Requests per minute per client IP on each auth route. */
    AUTH_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(10),
    /** Set when a reverse proxy sits in front, so rate limits see the client IP. */
    TRUST_PROXY: booleanFlag.default(false),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    S3_ENDPOINT: z.url(),
    /** Where devices reach the storage for presigned uploads and downloads. Defaults to S3_ENDPOINT. */
    S3_PUBLIC_ENDPOINT: z.url().optional(),
    S3_REGION: z.string().min(1).default('us-east-1'),
    S3_BUCKET: z.string().min(1),
    S3_ACCESS_KEY_ID: z.string().min(1),
    S3_SECRET_ACCESS_KEY: z.string().min(1),
    S3_FORCE_PATH_STYLE: booleanFlag.default(true),
    /** Base URL of the Whisper ASR service. Unset: voice capture answers TRANSCRIPTION_UNAVAILABLE. */
    TRANSCRIPTION_URL: z.url().optional(),
  })
  .transform(({ API_DOCS_ENABLED, ...env }) => ({
    ...env,
    API_DOCS_ENABLED: API_DOCS_ENABLED ?? env.NODE_ENV === 'development',
  }));

export type Env = z.output<typeof envSchema>;

/** Injection token for the validated environment. */
export const ENV = Symbol('ENV');

/** Fails fast at boot: a missing or invalid variable stops the process with a clear message. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
