/** A module that owns tables with Trash: it removes what stayed there past the cutoff. */
export interface TrashPurger {
  purgeTrashedBefore(cutoff: Date): Promise<number>;
}

/** Injection token for every module's purger, in the order they run. */
export const TRASH_PURGERS = Symbol('TRASH_PURGERS');
