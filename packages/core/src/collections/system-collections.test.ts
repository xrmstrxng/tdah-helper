import { describe, expect, it } from 'vitest';
import { planSystemCollections, systemCollectionBlueprints } from './system-collections.js';

function sequentialIds() {
  let next = 0;
  return () => `id-${String(next++)}`;
}

describe('planSystemCollections', () => {
  it('creates Inbox, Ideas, Shopping with Grocery and Online, and Art (notes and collections rule 13)', () => {
    const planned = planSystemCollections(sequentialIds());
    expect(planned.map((collection) => collection.systemKey)).toEqual([
      'inbox',
      'ideas',
      'shopping',
      'grocery',
      'online',
      'art',
    ]);
  });

  it('nests Grocery and Online under Shopping', () => {
    const planned = planSystemCollections(sequentialIds());
    const shopping = planned.find((collection) => collection.systemKey === 'shopping');
    const children = planned.filter((collection) => collection.parentId === shopping?.id);
    expect(children.map((collection) => collection.systemKey)).toEqual(['grocery', 'online']);
  });

  it('uses the checklist model for Shopping and its sections (notes and collections rule 16)', () => {
    for (const blueprint of systemCollectionBlueprints) {
      const isShopping = ['shopping', 'grocery', 'online'].includes(blueprint.key);
      expect(blueprint.model).toBe(isShopping ? 'checklist' : 'notes');
    }
  });

  it('lists every parent before its children', () => {
    const seen = new Set<string>();
    for (const blueprint of systemCollectionBlueprints) {
      if (blueprint.parentKey) expect(seen.has(blueprint.parentKey)).toBe(true);
      seen.add(blueprint.key);
    }
  });
});
