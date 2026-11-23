import { describe, expect, it } from 'vitest';
import { notificationSettingsRowSchema, userPreferencesRowSchema } from './preferences.js';

const stamps = { created_at: '2026-11-23T12:00:00.000Z', updated_at: '2026-11-23T12:00:00.000Z' };

describe('userPreferencesRowSchema', () => {
  it('fills every default, so a missing preference behaves like a new account', () => {
    expect(userPreferencesRowSchema.parse(stamps)).toMatchObject({
      appearance: 'auto',
      home_summary: false,
      auto_escalate: true,
      auto_archive_days: 30,
      quiet_allows_important: true,
      locale: null,
    });
  });

  it('rejects a quiet hour that is not HH:MM and archive days out of range', () => {
    expect(userPreferencesRowSchema.safeParse({ ...stamps, quiet_start: '7pm' }).success).toBe(
      false,
    );
    expect(userPreferencesRowSchema.safeParse({ ...stamps, auto_archive_days: 2 }).success).toBe(
      false,
    );
  });
});

describe('notificationSettingsRowSchema', () => {
  it('reads offsets stored as JSON text on the device', () => {
    const row = notificationSettingsRowSchema.parse({
      ...stamps,
      type: 'bill',
      default_offsets: '[1440, 60]',
    });
    expect(row.default_offsets).toEqual([1440, 60]);
    expect(row.time_of_day).toBe('09:00');
  });

  it('rejects offsets that are not a list of minutes', () => {
    for (const offsets of ['not json', '[-5]', '{"a":1}']) {
      expect(
        notificationSettingsRowSchema.safeParse({
          ...stamps,
          type: 'commitment',
          default_offsets: offsets,
        }).success,
      ).toBe(false);
    }
  });
});
