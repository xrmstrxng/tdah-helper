import type { ZodError } from 'zod';

/**
 * Picks one message key per field from a validation error. Zod messages are English and
 * never reach the screen; each field maps to a translated key instead.
 */
export function getFieldErrorKeys<Field extends string, Key extends string>(
  error: ZodError,
  keyByField: Record<Field, Key | ((code: string) => Key)>,
): Partial<Record<Field, Key>> {
  const result: Partial<Record<Field, Key>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]) as Field;
    const key = keyByField[field] as Key | ((code: string) => Key) | undefined;
    if (key === undefined || result[field] !== undefined) continue;
    result[field] = typeof key === 'function' ? key(issue.code) : key;
  }
  return result;
}
