import { describe, expect, it } from 'vitest';
import { calculateThisWeekStart, containsWebLink, isAutomaticView } from './automatic-views.js';

describe('automatic views', () => {
  it('counts the last 7 days as this week', () => {
    expect(calculateThisWeekStart(new Date('2026-10-15T12:00:00.000Z')).toISOString()).toBe(
      '2026-10-08T12:00:00.000Z',
    );
  });

  it('finds notes that keep a web address', () => {
    expect(containsWebLink('recipe https://example.com/pasta')).toBe(true);
    expect(containsWebLink('see www.example.com later')).toBe(true);
    expect(containsWebLink('call mom at 5')).toBe(false);
  });

  it('knows the view names', () => {
    expect(isAutomaticView('lists')).toBe(true);
    expect(isAutomaticView('with-date')).toBe(false);
  });
});
