import { getNotePreview } from './note-preview';

describe('getNotePreview', () => {
  it('uses the title as heading and the content as body', () => {
    expect(getNotePreview({ title: 'Groceries', content: 'milk' })).toEqual({
      heading: 'Groceries',
      body: 'milk',
    });
  });

  it('uses the first line when there is no title', () => {
    expect(getNotePreview({ title: null, content: 'call Ana\nabout Friday' })).toEqual({
      heading: 'call Ana',
      body: 'about Friday',
    });
  });

  it('has no body for a one-line note', () => {
    expect(getNotePreview({ title: '  ', content: ' just this ' })).toEqual({
      heading: 'just this',
      body: null,
    });
  });
});
