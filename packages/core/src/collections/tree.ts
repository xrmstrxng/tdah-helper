import { AppError } from '@echodump/contracts';

/** Notes and collections rule 9: a root collection is depth 1; the deepest allowed is 3. */
export const MAX_COLLECTION_DEPTH = 3;

export interface CollectionNode {
  id: string;
  parentId: string | null;
}

function indexById(collections: readonly CollectionNode[]): Map<string, CollectionNode> {
  return new Map(collections.map((collection) => [collection.id, collection]));
}

/** IDs from the direct parent up to the root. Stops on a corrupt loop instead of hanging. */
export function getAncestorIds(
  parentId: string | null,
  collections: readonly CollectionNode[],
): string[] {
  const byId = indexById(collections);
  const ancestors: string[] = [];
  let current = parentId;
  while (current !== null && !ancestors.includes(current)) {
    ancestors.push(current);
    current = byId.get(current)?.parentId ?? null;
  }
  return ancestors;
}

/** Levels in the subtree rooted at `id`: 1 for a collection without children. */
export function calculateSubtreeHeight(id: string, collections: readonly CollectionNode[]): number {
  const children = collections.filter((collection) => collection.parentId === id);
  return 1 + Math.max(0, ...children.map((child) => calculateSubtreeHeight(child.id, collections)));
}

/**
 * Checks that `collectionId` can live under `parentId` (creating or moving it), with its whole
 * subtree. Throws COLLECTION_CYCLE (rule 10) or COLLECTION_DEPTH_EXCEEDED (rule 9).
 * `collections` is every live collection of the user, including `collectionId` if it exists.
 */
export function assertCanPlaceCollection(
  collectionId: string,
  parentId: string | null,
  collections: readonly CollectionNode[],
): void {
  if (parentId === null) {
    if (calculateSubtreeHeight(collectionId, collections) > MAX_COLLECTION_DEPTH) {
      throw new AppError('COLLECTION_DEPTH_EXCEEDED');
    }
    return;
  }
  const ancestors = getAncestorIds(parentId, collections);
  if (parentId === collectionId || ancestors.includes(collectionId)) {
    throw new AppError('COLLECTION_CYCLE');
  }
  const depthOfCollection = ancestors.length + 1;
  const deepest = depthOfCollection + calculateSubtreeHeight(collectionId, collections) - 1;
  if (deepest > MAX_COLLECTION_DEPTH) throw new AppError('COLLECTION_DEPTH_EXCEEDED');
}

/** The query form of `assertCanPlaceCollection`, for offering only valid choices. */
export function canPlaceCollection(
  collectionId: string,
  parentId: string | null,
  collections: readonly CollectionNode[],
): boolean {
  try {
    assertCanPlaceCollection(collectionId, parentId, collections);
    return true;
  } catch {
    return false;
  }
}

/** The collection and everything under it, the collection first. */
export function getSubtreeIds(id: string, collections: readonly CollectionNode[]): string[] {
  const children = collections.filter((collection) => collection.parentId === id);
  return [id, ...children.flatMap((child) => getSubtreeIds(child.id, collections))];
}
