import { isProfileModel } from '@recto/contracts';
import { getAncestorIds } from '@recto/core';
import type { CollectionRow } from './queries';

export interface TreeItem {
  row: CollectionRow;
  /** 0 for a top level collection. */
  depth: number;
}

/** Orders collections parent first, children right under their parent, for an indented list. */
export function flattenTree(rows: readonly CollectionRow[]): TreeItem[] {
  const ids = new Set(rows.map((row) => row.id));
  const childrenOf = (parentId: string | null) =>
    rows.filter((row) =>
      // A collection whose parent is not listed (a person, say) shows at the top level.
      parentId === null
        ? row.parent_id === null || !ids.has(row.parent_id)
        : row.parent_id === parentId,
    );
  const visit = (row: CollectionRow, depth: number): TreeItem[] => [
    { row, depth },
    ...childrenOf(row.id).flatMap((child) => visit(child, depth + 1)),
  ];
  return childrenOf(null).flatMap((row) => visit(row, 0));
}

/** Profiles (people, pets, places) and their sections have their own screens, so collection
 * lists leave them out. */
export function excludeProfiles(rows: readonly CollectionRow[]): CollectionRow[] {
  const nodes = rows.map((row) => ({ id: row.id, parentId: row.parent_id }));
  const personIds = new Set(rows.filter((row) => isProfileModel(row.model)).map((row) => row.id));
  return rows.filter(
    (row) =>
      !personIds.has(row.id) &&
      !getAncestorIds(row.parent_id, nodes).some((id) => personIds.has(id)),
  );
}
