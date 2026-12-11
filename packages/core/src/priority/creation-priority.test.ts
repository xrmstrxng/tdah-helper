import { describe, expect, it } from 'vitest';
import { calculateCreationPriority } from './creation-priority.js';

describe('calculateCreationPriority (priority rules 3 and 4)', () => {
  it('is normal without a collection default', () => {
    expect(calculateCreationPriority([])).toBe('normal');
    expect(calculateCreationPriority([null, null])).toBe('normal');
  });

  it("takes the collection's default", () => {
    expect(calculateCreationPriority([null, 'low'])).toBe('low');
  });

  it('takes the highest default when collections differ', () => {
    expect(calculateCreationPriority(['low', 'high', null, 'normal'])).toBe('high');
  });
});
