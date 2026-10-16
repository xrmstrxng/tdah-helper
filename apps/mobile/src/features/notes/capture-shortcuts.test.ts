import { planCaptureShortcuts, type ShortcutTargets } from './capture-shortcuts';

const targets: ShortcutTargets = {
  collections: [{ id: 'c-ideas', name: 'Ideas' }],
  people: [
    { id: 'p-ana', name: 'Ana Souza' },
    { id: 'p-bia', name: 'Bia' },
  ],
  notes: [{ id: 'n-trip', name: 'Trip plan' }],
};

describe('planCaptureShortcuts (notes and collections rules 19 to 21)', () => {
  it('applies shortcuts that name something known', () => {
    const plan = planCaptureShortcuts('Gift for @Ana #ideas, see [[trip plan]]', targets);
    expect(plan.collectionIds).toEqual(['c-ideas', 'p-ana']);
    expect(plan.linkedNoteIds).toEqual(['n-trip']);
    expect(plan.suggestions).toEqual([]);
  });

  it('offers to create what does not exist, never creating it', () => {
    const plan = planCaptureShortcuts('#books @Carla [[Reading list]]', targets);
    expect(plan.collectionIds).toEqual([]);
    expect(plan.suggestions).toEqual([
      { kind: 'create-collection', name: 'books' },
      { kind: 'create-person', name: 'Carla' },
      { kind: 'create-note', title: 'Reading list' },
    ]);
  });

  it('offers to link a person named without @', () => {
    const plan = planCaptureShortcuts('Lunch with Bia on Friday', targets);
    expect(plan.collectionIds).toEqual([]);
    expect(plan.suggestions).toEqual([{ kind: 'link-person', personId: 'p-bia', name: 'Bia' }]);
  });
});
