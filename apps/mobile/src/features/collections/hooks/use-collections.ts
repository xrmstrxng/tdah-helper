import { useQuery } from '@powersync/react';
import { excludeProfiles, flattenTree } from '../collection-tree';
import { LIVE_COLLECTIONS_SQL, TAGGED_COLLECTION_IDS_SQL, type CollectionRow } from '../queries';

/**
 * Browse's collections: pinned ones first (rule 11), then the whole tree. With a tag, only
 * the collections carrying it, as a flat list (people and tags rule 18).
 */
export function useCollections(tagId: string | null) {
  const collections = useQuery<CollectionRow>(LIVE_COLLECTIONS_SQL);
  const tagged = useQuery<{ id: string }>(TAGGED_COLLECTION_IDS_SQL, [tagId]);
  const visible = excludeProfiles(collections.data);
  const taggedIds = new Set(tagged.data.map((row) => row.id));
  return {
    isLoading: collections.isLoading,
    pinned: tagId ? [] : visible.filter((row) => row.pinned === 1),
    tree: tagId
      ? visible.filter((row) => taggedIds.has(row.id)).map((row) => ({ row, depth: 0 }))
      : flattenTree(visible),
  };
}
