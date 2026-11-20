import { profileModels, type ProfileModel } from '@recto/contracts';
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

/** The Spaces tab: People, Pets and Places always, then the user's top-level collections. */
export function useSpaces() {
  const { t } = useTranslation();
  const profiles = useQuery<SpaceProfileRow>(SPACE_PROFILES_SQL);
  const collections = useQuery<SpaceCollectionRow>(SPACE_COLLECTIONS_SQL);
  return {
    profiles: profileModels.map((model): ProfileSpace => ({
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
