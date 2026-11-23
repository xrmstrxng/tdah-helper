import { describe, expect, it } from 'vitest';
import { buildHighlightBudget, type HighlightCandidate } from './highlight-budget.js';

const item = (id: string, extra: Partial<HighlightCandidate> = {}): HighlightCandidate => ({
  id,
  priority: 'normal',
  isOverdue: false,
  dueAt: undefined,
  sortOrder: 0,
  ...extra,
});
const ids = (items: readonly HighlightCandidate[]) => items.map((candidate) => candidate.id);

describe('buildHighlightBudget (priority rules 8, 9 and 12)', () => {
  it('highlights one now item and at most three attention items, the rest as a count', () => {
    const important = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, index) =>
      item(id, { priority: 'high', sortOrder: index }),
    );
    const budget = buildHighlightBudget(important);
    expect(budget.now?.id).toBe('a');
    expect(ids(budget.attention)).toEqual(['b', 'c', 'd']);
    expect(budget.moreCount).toBe(2);
    expect(ids(budget.calm)).toEqual(['e', 'f']);
  });

  it('ranks overdue first, then priority, then the soonest date, then manual order', () => {
    const budget = buildHighlightBudget([
      item('later', { priority: 'high', dueAt: new Date('2027-10-20') }),
      item('sooner', { priority: 'high', dueAt: new Date('2027-10-12') }),
      item('late', { priority: 'low', isOverdue: true }),
      item('undated', { priority: 'high' }),
    ]);
    expect(budget.now?.id).toBe('late');
    expect(ids(budget.attention)).toEqual(['sooner', 'later', 'undated']);
  });

  it('never highlights normal or low items to fill the budget', () => {
    const budget = buildHighlightBudget([item('x'), item('y', { priority: 'low' })]);
    expect(budget.now).toBeUndefined();
    expect(budget.attention).toEqual([]);
    expect(budget.moreCount).toBe(0);
    expect(ids(budget.calm)).toEqual(['x', 'y']);
  });
});
