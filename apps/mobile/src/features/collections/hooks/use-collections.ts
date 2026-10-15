import { useQuery } from '@powersync/react';
import { flattenTree } from '../collection-tree';
import { LIVE_COLLECTIONS_SQL, type CollectionRow } from '../queries';

/** Browse's collections: pinned ones first (rule 11), then the whole tree. */
export function useCollections() {
  const collections = useQuery<CollectionRow>(LIVE_COLLECTIONS_SQL);
  const visible = collections.data.filter((row) => row.model !== 'person');
  return {
    isLoading: collections.isLoading,
    pinned: visible.filter((row) => row.pinned === 1),
    tree: flattenTree(visible),
  };
}
