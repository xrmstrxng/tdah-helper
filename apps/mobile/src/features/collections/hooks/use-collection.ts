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
} from '../repository';

/** Stands for a collection not created yet when asking the tree rules. */
const NEW_COLLECTION = 'new';

export interface MoveTarget {
  /** Null moves the collection to the top level. */
  parentId: string | null;
  name: string;
  depth: number;
}

/** One collection: its sub-collections, what it can do and where it can move. */
export function useCollection(id: string) {
  const { t } = useTranslation();
  const db = usePowerSync();
  const collections = useQuery<CollectionRow>(LIVE_COLLECTIONS_SQL);
  const nodes = collections.data.map((row) => ({ id: row.id, parentId: row.parent_id }));
  const row = collections.data.find((collection) => collection.id === id);
  const isSystem = row?.system_key != null;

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
    isPinned: row?.pinned === 1,
    isSystem,
    // Rule 9: a new sub-collection must still fit within 3 levels.
    canAddChild: row?.system_key !== 'inbox' && canPlaceCollection(NEW_COLLECTION, id, nodes),
    children: collections.data
      .filter((child) => child.parent_id === id)
      .map((child) => ({ id: child.id, name: getCollectionName(child, t) })),
    moveTargets,
    rename: (name: string) => renameCollection(db, id, name, new Date()),
    togglePinned: () => setCollectionPinned(db, id, row?.pinned !== 1, new Date()),
    keepsImagesOffline: row?.offline_attachments === 1,
    isLocked: row?.locked === 1,
    isComfort: row?.comfort === 1,
    toggleComfort: () => setCollectionComfort(db, id, row?.comfort !== 1, new Date()),
    /** Locking and unlocking both confirm the owner first (lock rule 3). */
    toggleLocked: async (): Promise<'changed' | 'unavailable' | 'cancelled'> => {
      if (!(await canUseDeviceLock())) return 'unavailable';
      if (!(await confirmOwner(t('lock.prompt')))) return 'cancelled';
      await setCollectionLocked(db, id, row?.locked !== 1, new Date());
      return 'changed';
    },
    toggleImagesOffline: () =>
      setCollectionOfflineAttachments(db, id, row?.offline_attachments !== 1, new Date()),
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
