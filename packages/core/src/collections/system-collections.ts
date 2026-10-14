import type { CollectionModel, SystemCollectionKey } from '@echodump/contracts';

export interface SystemCollectionBlueprint {
  key: SystemCollectionKey;
  model: CollectionModel;
  parentKey: SystemCollectionKey | null;
  sortOrder: number;
}

/**
 * The collections every user starts with (notes and collections rules 13 to 16). Parents come
 * before their children so they can be created in this order.
 */
export const systemCollectionBlueprints: readonly SystemCollectionBlueprint[] = [
  { key: 'inbox', model: 'notes', parentKey: null, sortOrder: 0 },
  { key: 'ideas', model: 'notes', parentKey: null, sortOrder: 1 },
  { key: 'shopping', model: 'checklist', parentKey: null, sortOrder: 2 },
  { key: 'grocery', model: 'checklist', parentKey: 'shopping', sortOrder: 0 },
  { key: 'online', model: 'checklist', parentKey: 'shopping', sortOrder: 1 },
  { key: 'art', model: 'notes', parentKey: null, sortOrder: 3 },
];

export interface PlannedSystemCollection {
  id: string;
  systemKey: SystemCollectionKey;
  model: CollectionModel;
  parentId: string | null;
  sortOrder: number;
}

/** Assigns IDs and links children to their parents. `generateId` is injected to stay pure. */
export function planSystemCollections(generateId: () => string): PlannedSystemCollection[] {
  const idByKey = new Map<SystemCollectionKey, string>();
  return systemCollectionBlueprints.map((blueprint) => {
    const id = generateId();
    idByKey.set(blueprint.key, id);
    return {
      id,
      systemKey: blueprint.key,
      model: blueprint.model,
      parentId: blueprint.parentKey ? (idByKey.get(blueprint.parentKey) ?? null) : null,
      sortOrder: blueprint.sortOrder,
    };
  });
}
