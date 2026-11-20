import { describe, expect, it } from 'vitest';
import {
  appendListMarker,
  applyListTyping,
  continueList,
  convertListMarker,
  parseListLine,
} from './lists.js';

// Notes and collections rule 42.
describe('convertListMarker', () => {
  it('turns "- " and "* " typed at the start of a line into a bullet', () => {
    expect(convertListMarker('-', '- ')).toBe('• ');
    expect(convertListMarker('shopping\n*', 'shopping\n* ')).toBe('shopping\n• ');
  });

  it('leaves a dash in the middle of a line alone', () => {
    expect(convertListMarker('a -', 'a - ')).toBe('a - ');
  });

  it('leaves pasted text alone', () => {
    expect(convertListMarker('', '- one\n- two')).toBe('- one\n- two');
  });
});

describe('continueList', () => {
  it('continues a bullet list on Enter', () => {
    expect(continueList('• milk', '• milk\n')).toBe('• milk\n• ');
  });

  it('continues a numbered list with the next number', () => {
    expect(continueList('1. call\n2. pay', '1. call\n2. pay\n')).toBe('1. call\n2. pay\n3. ');
  });

  it('ends the list when Enter is pressed on an empty item', () => {
    expect(continueList('• milk\n• ', '• milk\n• \n')).toBe('• milk\n');
    expect(continueList('1. call\n2. ', '1. call\n2. \n')).toBe('1. call\n');
  });

  it('continues an item in the middle of the text', () => {
    expect(continueList('• a\nend', '• a\n\nend')).toBe('• a\n• \nend');
  });

  it('leaves plain lines and other edits alone', () => {
    expect(continueList('hello', 'hello\n')).toBe('hello\n');
    expect(continueList('• milk', '• milks')).toBe('• milks');
    expect(continueList('• milk', 'pasted\n• milk')).toBe('pasted\n• milk');
  });
});

describe('applyListTyping', () => {
  it('builds a list from typing alone, and Enter twice ends it', () => {
    let text = '';
    for (const key of '- milk\neggs\n\n') text = applyListTyping(text, text + key);
    expect(text).toBe('• milk\n• eggs\n');
  });
});

describe('appendListMarker', () => {
  it('starts a list on a new line', () => {
    expect(appendListMarker('', 'bullet')).toBe('• ');
    expect(appendListMarker('groceries', 'numbered')).toBe('groceries\n1. ');
    expect(appendListMarker('groceries\n', 'bullet')).toBe('groceries\n• ');
  });
});

describe('parseListLine', () => {
  it('splits the marker from the text', () => {
    expect(parseListLine('• milk')).toEqual({ marker: '•', text: 'milk' });
    expect(parseListLine('12. pay rent')).toEqual({ marker: '12.', text: 'pay rent' });
    expect(parseListLine('plain')).toBeUndefined();
  });
});
