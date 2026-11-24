import type { ObjectStorage, PresignedUpload } from '../shared/storage/object-storage.js';

/** Object storage for integration tests: signs fake URLs and remembers deleted keys. */
export class FakeObjectStorage implements Pick<
  ObjectStorage,
  'ping' | 'presignUpload' | 'deleteObjects'
> {
  readonly deletedKeys: string[] = [];

  ping(): Promise<void> {
    return Promise.resolve();
  }

  presignUpload(key: string, contentType: string, _length: number, now: Date) {
    const upload: PresignedUpload = {
      url: `http://storage.test/echodump/${key}?X-Amz-Signature=fake`,
      headers: { 'Content-Type': contentType },
      expiresAt: new Date(now.getTime() + 15 * 60 * 1000),
    };
    return Promise.resolve(upload);
  }

  deleteObjects(keys: readonly string[]): Promise<void> {
    this.deletedKeys.push(...keys);
    return Promise.resolve();
  }
}
