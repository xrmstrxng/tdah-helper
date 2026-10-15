import { AppError } from '@echodump/contracts';

/**
 * A join row (note and collection, two linked notes, collection and tag) exists once per
 * pair. Devices reuse the existing row; a second row for the same pair would hit the unique
 * index and block the upload queue, so it is rejected without retry.
 */
export function assertSamePairRow(id: string, existingId: string | undefined): void {
  if (existingId !== undefined && existingId !== id) {
    throw new AppError('SYNC_INVALID_OPERATION');
  }
}
