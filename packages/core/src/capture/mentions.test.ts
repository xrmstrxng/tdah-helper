import { describe, expect, it } from 'vitest';
import { findMentionedPeople } from './mentions.js';

const people = [
  { id: 'ana', name: 'Ana Souza' },
  { id: 'bruno-l', name: 'Bruno Lima' },
  { id: 'bruno-c', name: 'Bruno Costa' },
  { id: 'jose', name: 'José' },
];

describe('findMentionedPeople (notes and collections rule 19)', () => {
  it('suggests a person named by a unique first name, ignoring accents and case', () => {
    expect(findMentionedPeople('almoço com ana e jose amanhã', people)).toEqual(['ana', 'jose']);
  });

  it('needs the full name when a first name is shared', () => {
    expect(findMentionedPeople('call Bruno', people)).toEqual([]);
    expect(findMentionedPeople('call Bruno Costa', people)).toEqual(['bruno-c']);
  });

  it('matches whole words only', () => {
    expect(findMentionedPeople('banana bread', people)).toEqual([]);
  });

  it('leaves out people already linked', () => {
    expect(findMentionedPeople('Ana and José', people, ['ana'])).toEqual(['jose']);
  });
});
