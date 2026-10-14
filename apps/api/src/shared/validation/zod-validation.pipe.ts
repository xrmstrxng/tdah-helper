import type { PipeTransform } from '@nestjs/common';
import type { ZodType, z } from 'zod';

/**
 * Validates a request part with a schema from contracts. A ZodError reaches the
 * ProblemDetailsFilter and becomes VALIDATION_FAILED with one entry per issue.
 */
export class ZodValidationPipe<Schema extends ZodType> implements PipeTransform<
  unknown,
  z.output<Schema>
> {
  constructor(private readonly schema: Schema) {}

  transform(value: unknown): z.output<Schema> {
    return this.schema.parse(value);
  }
}
