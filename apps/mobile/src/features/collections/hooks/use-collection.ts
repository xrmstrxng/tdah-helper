import { isProfileModel, prioritySchema, type Priority } from '@recto/contracts';
import { canPlaceCollection } from '@recto/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { canUseDeviceLock, confirmOwner } from '../../../shared/lock/device-auth';
import { getCollectionName } from '../../../shared/collections/collection-name';
import { excludeProfiles, flattenTree } from '../collection-tree';
import { LIVE_COLLECTIONS_SQL, type CollectionRow } from '../queries';
import {
  moveCollection,
  moveCollectionToTrash,
  renameCollection,
  setCollectionComfort,
  setCollectionDefaultPriority,
  setCollectionLocked,
  setCollectionOfflineAttachments,
  setCollectionPinned,
  setCollectionResurfacing,
} from '../repository';

/** Stands for a collection not created yet when asking the tree rules. */
const NEW_COLLECTION = 'new';

export interface MoveTarget {
  /** Null moves the collection to the top level. */
  parentId: string | null;
  name: string;
  depth: number;
}

/** The collection's switches (notes and collections rule 11), all off until it has loaded. */
function readFlags(row: CollectionRow | undefined) {
  return {
    isPinned: row?.pinned === 1,
    keepsImagesOffline: row?.offline_attachments === 1,
    isLocked: row?.locked === 1,
    isComfort: row?.comfort === 1,
    isResurfacing: row?.resurfacing === 1,
  };
}

type LockOutcome = 'changed' | 'unavailable' | 'cancelled';

/** Locking and unlocking both confirm the owner first (lock rule 3). */
async function toggleLockedWithOwner(
  db: ReturnType<typeof usePowerSync>,
  id: string,
  locked: boolean,
  prompt: string,
): Promise<LockOutcome> {
  if (!(await canUseDeviceLock())) return 'unavailable';
  if (!(await confirmOwner(prompt))) return 'cancelled';
  await setCollectionLocked(db, id, locked, new Date());
  return 'changed';
}

/** One collection: its sub-collections, what it can do and where it can move. */
export function useCollection(id: string) {
  const { t } = useTranslation();
  const db = usePowerSync();
  const collections = useQuery<CollectionRow>(LIVE_COLLECTIONS_SQL);
  const nodes = collections.data.map((row) => ({ id: row.id, parentId: row.parent_id }));
  const row = collections.data.find((collection) => collection.id === id);
  const isSystem = row?.system_key != null;
  const flags = readFlags(row);

  const moveTargets: MoveTarget[] = [
    { parentId: null, name: t('collections.topLevel'), depth: 0 },
    // The Inbox only holds notes that are nowhere else, so nothing nests in it.
    ...flattenTree(
      excludeProfiles(collections.data).filter((other) => other.system_key !== 'inbox'),
    ).map(({ row: other, depth }) => ({
      parentId: other.id,
      name: getCollectionName(other, t),
      depth: depth + 1,
    })),
  ].filter(
    (target) =>
      target.parentId !== (row?.parent_id ?? null) &&
      canPlaceCollection(id, target.parentId, nodes),
  );

  return {
    isLoading: collections.isLoading,
    isMissing: !collections.isLoading && row === undefined,
    name: row ? getCollectionName(row, t) : '',
    storedName: row?.name ?? '',
    isProfile: isProfileModel(row?.model),
    ...flags,
    isSystem,
    // Rule 9: a new sub-collection must still fit within 3 levels.
    canAddChild: row?.system_key !== 'inbox' && canPlaceCollection(NEW_COLLECTION, id, nodes),
    children: collections.data
      .filter((child) => child.parent_id === id)
      .map((child) => ({ id: child.id, name: getCollectionName(child, t) })),
    moveTargets,
    rename: (name: string) => renameCollection(db, id, name, new Date()),
    togglePinned: () => setCollectionPinned(db, id, !flags.isPinned, new Date()),
    toggleResurfacing: () => setCollectionResurfacing(db, id, !flags.isResurfacing, new Date()),
    toggleComfort: () => setCollectionComfort(db, id, !flags.isComfort, new Date()),
    toggleLocked: () => toggleLockedWithOwner(db, id, !flags.isLocked, t('lock.prompt')),
    toggleImagesOffline: () =>
      setCollectionOfflineAttachments(db, id, !flags.keepsImagesOffline, new Date()),
    defaultPriority: prioritySchema
      .nullable()
      .catch(null)
      .parse(row?.default_priority ?? null),
    setDefaultPriority: (priority: Priority | null) =>
      setCollectionDefaultPriority(db, id, priority, new Date()),
    moveTo: (parentId: string | null) => moveCollection(db, id, parentId, new Date()),
    moveToTrash: () => moveCollectionToTrash(db, id, new Date()),
  };
}
