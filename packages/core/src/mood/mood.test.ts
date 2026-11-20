import { describe, expect, it } from 'vitest';
import { calculateNextMood } from './mood.js';

describe('calculateNextMood (mood rule 2)', () => {
  it('picks a face when the day has none', () => {
    expect(calculateNextMood(undefined, 'good')).toBe('good');
  });

  it('changes to another face', () => {
    expect(calculateNextMood('good', 'low')).toBe('low');
  });

  it('clears the day when the picked face is tapped again', () => {
    expect(calculateNextMood('good', 'good')).toBeUndefined();
  });
});
