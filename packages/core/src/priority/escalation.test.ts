import { describe, expect, it } from 'vitest';
import { calculateEffectivePriority, type EscalationInput } from './escalation.js';

const TZ = 'America/Sao_Paulo';
// Monday 2027-10-11, 10:00 in São Paulo.
const NOW = new Date('2027-10-11T13:00:00.000Z');
const at = (iso: string) => new Date(iso);
const input = (extra: Partial<EscalationInput>): EscalationInput => ({
  stored: 'normal',
  dueAt: undefined,
  isOpen: true,
  autoEscalate: true,
  now: NOW,
  timeZone: TZ,
  ...extra,
});

describe('calculateEffectivePriority (priority rules 5 to 7)', () => {
  it('keeps the stored priority for a note without a date', () => {
    expect(calculateEffectivePriority(input({ stored: 'low' }))).toEqual({
      priority: 'low',
      isOverdue: false,
    });
  });

  it('raises low to normal from 3 local days before, not 4', () => {
    const thursday = at('2027-10-14T15:00:00.000Z');
    const friday = at('2027-10-15T15:00:00.000Z');
    expect(calculateEffectivePriority(input({ stored: 'low', dueAt: thursday })).priority).toBe(
      'normal',
    );
    expect(calculateEffectivePriority(input({ stored: 'low', dueAt: friday })).priority).toBe(
      'low',
    );
  });

  it('raises anything to high from 1 local day before', () => {
    const tomorrowNight = at('2027-10-13T01:00:00.000Z'); // Tuesday 22:00 in São Paulo
    expect(
      calculateEffectivePriority(input({ stored: 'low', dueAt: tomorrowNight })).priority,
    ).toBe('high');
    const wednesday = at('2027-10-13T15:00:00.000Z');
    expect(calculateEffectivePriority(input({ stored: 'normal', dueAt: wednesday })).priority).toBe(
      'normal',
    );
  });

  it('counts days in the user timezone', () => {
    // 23:00 on Tuesday in São Paulo is already Wednesday in UTC: still 1 day ahead.
    const tuesdayLate = at('2027-10-13T02:00:00.000Z');
    expect(calculateEffectivePriority(input({ dueAt: tuesdayLate })).priority).toBe('high');
  });

  it('marks overdue whatever the priority', () => {
    const yesterday = at('2027-10-10T13:00:00.000Z');
    expect(calculateEffectivePriority(input({ stored: 'low', dueAt: yesterday }))).toEqual({
      priority: 'high',
      isOverdue: true,
    });
  });

  it('does not escalate done, skipped or snoozed occurrences (rule 7)', () => {
    const today = at('2027-10-11T20:00:00.000Z');
    expect(
      calculateEffectivePriority(input({ stored: 'low', dueAt: today, isOpen: false })),
    ).toEqual({ priority: 'low', isOverdue: false });
  });

  it('only flags overdue when escalation is switched off (rule 5)', () => {
    const today = at('2027-10-11T20:00:00.000Z');
    expect(
      calculateEffectivePriority(input({ stored: 'low', dueAt: today, autoEscalate: false })),
    ).toEqual({ priority: 'low', isOverdue: false });
  });
  it('an all-day item is late from the next local day, not during its day (scheduling rule 32)', () => {
    // Midnight in São Paulo on the 11th (today) and on the 10th.
    const todayAllDay = at('2027-10-11T03:00:00.000Z');
    const yesterdayAllDay = at('2027-10-10T03:00:00.000Z');
    expect(calculateEffectivePriority(input({ dueAt: todayAllDay, allDay: true })).isOverdue).toBe(
      false,
    );
    expect(calculateEffectivePriority(input({ dueAt: todayAllDay })).isOverdue).toBe(true);
    expect(
      calculateEffectivePriority(input({ dueAt: yesterdayAllDay, allDay: true })).isOverdue,
    ).toBe(true);
  });
});
