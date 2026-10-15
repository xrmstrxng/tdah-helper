import { AppError, tagRowSchema } from '@echodump/contracts';
import { normalizeForMatching } from '@echodump/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';
import { attachPair, detachPair } from '../../shared/sync/pair-rows';

/**
 * Creates a tag inline (rule 17). Names are unique ignoring case and accents (rule 15),
 * checked here first so the server never has to reject it. Returns the new ID.
 */
export async function createTag(
  db: CommonPowerSyncDatabase,
  name: string,
  now: Date,
): Promise<string> {
  const at = now.toISOString();
  const row = tagRowSchema.parse({ name, created_at: at, updated_at: at });
  const id = generateId();
  await db.writeTransaction(async (tx) => {
    const live = await tx.getAll<{ name: string }>(
      'SELECT name FROM tags WHERE deleted_at IS NULL',
    );
    const key = normalizeForMatching(row.name);
    if (live.some((tag) => normalizeForMatching(tag.name) === key)) {
      throw new AppError('TAG_NAME_TAKEN');
    }
    await tx.execute(
      'INSERT INTO tags (id, name, color, emoji, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, row.name, row.color, row.emoji, at, at],
    );
  });
  return id;
}

export async function tagCollection(
  db: CommonPowerSyncDatabase,
  collectionId: string,
  tagId: string,
  now: Date,
): Promise<void> {
  await db.writeTransaction((tx) => attachPair(tx, 'collection_tags', [collectionId, tagId], now));
}

export async function untagCollection(
  db: CommonPowerSyncDatabase,
  collectionId: string,
  tagId: string,
  now: Date,
): Promise<void> {
  await db.writeTransaction((tx) => detachPair(tx, 'collection_tags', [collectionId, tagId], now));
}
