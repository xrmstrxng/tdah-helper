import type { ProfileModel } from '@recto/contracts';
import { useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { getCollectionName } from '../../../shared/collections/collection-name';
import {
  SPACE_COLLECTIONS_SQL,
  SPACE_PROFILES_SQL,
  type SpaceCollectionRow,
  type SpaceProfileRow,
} from '../queries';

export interface ProfileSpace {
  model: ProfileModel;
  names: string[];
}

export interface CollectionSpace {
  id: string;
  name: string;
  /** Sub-collection names, shown under the name. */
  detail: string;
  noteCount: number;
}

/**
 * Pets left Spaces on 2026-11-25 (people and tags rule 24): not everyone has one, and the row
 * took room. The model stays for data already there; its pages still open.
 */
const SPACE_MODELS: readonly ProfileModel[] = ['person', 'place'];

/** The Spaces tab: People and Places always, then the user's top-level collections. */
export function useSpaces() {
  const { t } = useTranslation();
  const profiles = useQuery<SpaceProfileRow>(SPACE_PROFILES_SQL);
  const collections = useQuery<SpaceCollectionRow>(SPACE_COLLECTIONS_SQL);
  return {
    profiles: SPACE_MODELS.map((model): ProfileSpace => ({
      model,
      names: profiles.data
        .filter((row) => row.model === model)
        .map((row) => row.name ?? '')
        .filter((name) => name !== ''),
    })),
    collections: collections.data.map((row): CollectionSpace => ({
      id: row.id,
      name: getCollectionName(row, t),
      detail: row.child_names ?? '',
      noteCount: row.note_count,
    })),
  };
}
