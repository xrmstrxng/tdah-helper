import { describe, expect, it } from 'vitest';
import {
  assertCanPlaceCollection,
  calculateSubtreeHeight,
  canPlaceCollection,
  getSubtreeIds,
  type CollectionNode,
} from './tree.js';

// home > shopping > grocery ; work (root, no children)
const collections: CollectionNode[] = [
  { id: 'home', parentId: null },
  { id: 'shopping', parentId: 'home' },
  { id: 'grocery', parentId: 'shopping' },
  { id: 'work', parentId: null },
];

const codeOf = (place: () => void) => {
  try {
    place();
    return 'ok';
  } catch (error) {
    return (error as { code: string }).code;
  }
};

describe('assertCanPlaceCollection', () => {
  it('allows three levels (notes and collections rule 9)', () => {
    expect(
      codeOf(() => {
        assertCanPlaceCollection('new', 'shopping', collections);
      }),
    ).toBe('ok');
  });

  it('rejects a fourth level with COLLECTION_DEPTH_EXCEEDED (rule 9)', () => {
    expect(
      codeOf(() => {
        assertCanPlaceCollection('new', 'grocery', collections);
      }),
    ).toBe('COLLECTION_DEPTH_EXCEEDED');
  });

  it('counts the subtree that moves along (rule 9)', () => {
    // shopping has a child, so under work it reaches depth 3: fine. Under grocery it would not.
    expect(
      codeOf(() => {
        assertCanPlaceCollection('shopping', 'work', collections);
      }),
    ).toBe('ok');
    const deeper = [...collections, { id: 'deep', parentId: 'work' }];
    expect(
      codeOf(() => {
        assertCanPlaceCollection('shopping', 'deep', deeper);
      }),
    ).toBe('COLLECTION_DEPTH_EXCEEDED');
  });

  it('rejects moving a collection inside itself or a descendant with COLLECTION_CYCLE (rule 10)', () => {
    expect(
      codeOf(() => {
        assertCanPlaceCollection('home', 'home', collections);
      }),
    ).toBe('COLLECTION_CYCLE');
    expect(
      codeOf(() => {
        assertCanPlaceCollection('home', 'grocery', collections);
      }),
    ).toBe('COLLECTION_CYCLE');
  });

  it('allows moving a whole tree back to the root', () => {
    expect(
      codeOf(() => {
        assertCanPlaceCollection('shopping', null, collections);
      }),
    ).toBe('ok');
  });
});

describe('calculateSubtreeHeight', () => {
  it('is 1 for a leaf and grows with each level', () => {
    expect(calculateSubtreeHeight('grocery', collections)).toBe(1);
    expect(calculateSubtreeHeight('home', collections)).toBe(3);
  });
});

describe('canPlaceCollection', () => {
  it('answers without throwing, for offering only valid parents', () => {
    expect(canPlaceCollection('work', 'shopping', collections)).toBe(true);
    expect(canPlaceCollection('home', 'grocery', collections)).toBe(false);
    expect(canPlaceCollection('home', 'work', collections)).toBe(false);
  });
});

describe('getSubtreeIds', () => {
  it('lists the collection and every descendant (deleting moves them to Trash together)', () => {
    expect(getSubtreeIds('home', collections)).toEqual(['home', 'shopping', 'grocery']);
    expect(getSubtreeIds('work', collections)).toEqual(['work']);
  });
});
