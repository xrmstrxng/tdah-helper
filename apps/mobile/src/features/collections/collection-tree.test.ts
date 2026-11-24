import { flattenTree } from './collection-tree';
import type { CollectionRow } from './queries';

const row = (id: string, parentId: string | null): CollectionRow => ({
  id,
  parent_id: parentId,
  name: id,
  system_key: null,
  model: 'notes',
  pinned: 0,
  sort_order: 0,
  default_priority: null,
  offline_attachments: 0,
  locked: 0,
  comfort: 0,
  resurfacing: 0,
});

describe('flattenTree', () => {
  it('puts children right under their parent, one level deeper', () => {
    const items = flattenTree([
      row('home', null),
      row('work', null),
      row('shopping', 'home'),
      row('grocery', 'shopping'),
    ]);
    expect(items.map(({ row: item, depth }) => `${item.id}:${String(depth)}`)).toEqual([
      'home:0',
      'shopping:1',
      'grocery:2',
      'work:0',
    ]);
  });

  it('shows a collection whose parent is not listed at the top level', () => {
    expect(flattenTree([row('gifts', 'a-person')]).map((item) => item.depth)).toEqual([0]);
  });
});
