import { usePowerSync, useQuery } from '@powersync/react';
import { PEOPLE_SQL, type PersonListRow } from '../queries';
import { createPerson } from '../repository';

/** The People list, optionally filtered by one tag (people and tags rule 18). */
export function usePeople(tagId: string | null) {
  const db = usePowerSync();
  const people = useQuery<PersonListRow>(PEOPLE_SQL, [tagId]);
  return {
    isLoading: people.isLoading,
    people: people.data,
    create: (name: string) => createPerson(db, name, new Date()),
  };
}
