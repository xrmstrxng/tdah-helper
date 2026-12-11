import { pickFeatured } from './featured-options';

const people = [
  { id: 'ana', label: 'Ana', noteCount: 2 },
  { id: 'bia', label: 'Bia', noteCount: 9 },
  { id: 'caio', label: 'Caio', noteCount: 0 },
  { id: 'duda', label: 'Duda', noteCount: 5 },
  { id: 'eva', label: 'Eva', noteCount: 5 },
];

describe('pickFeatured (notes and collections rule 43)', () => {
  it('shows a short list whole', () => {
    expect(pickFeatured(people.slice(0, 3), [])).toEqual({
      shown: people.slice(0, 3),
      hiddenCount: 0,
    });
  });

  it('keeps the three with most notes, in name order, and counts the rest', () => {
    const { shown, hiddenCount } = pickFeatured(people, []);
    expect(shown.map((person) => person.id)).toEqual(['bia', 'duda', 'eva']);
    expect(hiddenCount).toBe(2);
  });

  it('always shows what is picked, even with few notes', () => {
    const { shown, hiddenCount } = pickFeatured(people, ['caio']);
    expect(shown.map((person) => person.id)).toEqual(['bia', 'caio', 'duda']);
    expect(hiddenCount).toBe(2);
  });
});
