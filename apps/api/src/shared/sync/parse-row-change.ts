import type { z } from 'zod';

type RowSchema = z.ZodObject;

/** A full row from a PUT: every column validated, missing ones get their defaults. */
export function parseFullRow<Schema extends RowSchema>(
  schema: Schema,
  data: Record<string, unknown> | undefined,
): z.output<Schema> {
  return schema.parse(data ?? {});
}

/**
 * The columns a PATCH sent, validated. Only keys present in `data` are returned, so a column
 * the device did not touch is never reset to its default.
 */
export function parsePatch<Schema extends RowSchema>(
  schema: Schema,
  data: Record<string, unknown> | undefined,
): Partial<z.output<Schema>> {
  const sent = data ?? {};
  const parsed = schema.partial().parse(sent) as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(sent)
      .filter((key) => key in schema.shape)
      .map((key) => [key, parsed[key]]),
  ) as Partial<z.output<Schema>>;
}

const toCamelCase = (column: string) =>
  column.replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase());

/**
 * Device column names and values to Drizzle insert values: `sort_order` becomes `sortOrder`
 * and `*_at` ISO strings become Dates.
 */
export function toColumnValues(row: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(row).map(([column, value]) => [
      toCamelCase(column),
      column.endsWith('_at') && typeof value === 'string' ? new Date(value) : value,
    ]),
  );
}
