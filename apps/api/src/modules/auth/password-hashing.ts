import { hash, verify } from '@node-rs/argon2';

// Argon2id with the OWASP minimum recommendation (19 MiB, 2 iterations, 1 lane).
const ARGON2_OPTIONS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

export function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

export function isPasswordValid({
  hash: passwordHash,
  password,
}: {
  hash: string;
  password: string;
}): Promise<boolean> {
  return verify(passwordHash, password);
}
