import { ideaStatuses } from '@echodump/contracts';
import { getNextValue, getNoteFieldsView } from './note-fields';

describe('getNoteFieldsView (notes and collections rule 5)', () => {
  it('fills defaults for a note that has no fields yet', () => {
    expect(getNoteFieldsView('idea', '{}')).toEqual({ kind: 'idea', fields: { status: 'idea' } });
    expect(getNoteFieldsView('artwork', null)).toEqual({
      kind: 'artwork',
      fields: { type: null, status: 'want' },
    });
    expect(getNoteFieldsView('shopping_item', 'not json')).toEqual({
      kind: 'shopping_item',
      fields: { checked: false },
    });
  });

  it('reads stored values and shows plain notes without controls', () => {
    expect(getNoteFieldsView('shopping_item', '{"checked":true}')).toEqual({
      kind: 'shopping_item',
      fields: { checked: true },
    });
    expect(getNoteFieldsView('note', '{"checked":true}')).toEqual({ kind: 'note' });
  });
});

describe('getNextValue', () => {
  it('moves an idea forward idea, want, doing, done and wraps around', () => {
    expect(getNextValue(ideaStatuses, 'idea')).toBe('want');
    expect(getNextValue(ideaStatuses, 'doing')).toBe('done');
    expect(getNextValue(ideaStatuses, 'done')).toBe('idea');
  });
});
