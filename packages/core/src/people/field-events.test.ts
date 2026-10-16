import { describe, expect, it } from 'vitest';
import { listOccurrences } from '../scheduling/occurrences.js';
import { FIELD_EVENT_RRULE, planFieldEvents } from './field-events.js';

const TZ = 'America/Sao_Paulo';
const keys = ['birthday'];
const existing = (startsAt: string, deletedAt: string | null = null) => [
  { id: 'e1', sourceField: 'birthday', startsAt, deletedAt },
];

describe('planFieldEvents (scheduling rules 13 to 15, Phase 4 acceptance)', () => {
  it('creates a yearly event when the birthday is filled', () => {
    expect(planFieldEvents({ birthday: '--12-25' }, keys, [], TZ)).toEqual([
      { kind: 'create', sourceField: 'birthday', startsAt: new Date('2000-12-25T02:00:00.000Z') },
    ]);
  });

  it("changing a person's birthday updates the yearly event", () => {
    const [change] = planFieldEvents(
      { birthday: '1990-03-05' },
      keys,
      existing('2000-12-25T02:00:00.000Z'),
      TZ,
    );
    expect(change).toEqual({
      kind: 'update',
      id: 'e1',
      startsAt: new Date('1990-03-05T03:00:00.000Z'),
    });
  });

  it('leaves the event alone when nothing changed', () => {
    expect(
      planFieldEvents({ birthday: '--12-25' }, keys, existing('2000-12-25T02:00:00.000Z'), TZ),
    ).toEqual([]);
  });

  it('soft-deletes the event when the field is cleared, and brings it back when refilled', () => {
    expect(planFieldEvents({}, keys, existing('2000-12-25T02:00:00.000Z'), TZ)).toEqual([
      { kind: 'delete', id: 'e1' },
    ]);
    const deleted = existing('2000-12-25T02:00:00.000Z', '2027-01-01T00:00:00.000Z');
    expect(planFieldEvents({ birthday: '--12-25' }, keys, deleted, TZ)[0]?.kind).toBe('update');
  });

  it('keeps February 29 in leap years and moves it to the 28th in others (rule 15)', () => {
    const [change] = planFieldEvents({ birthday: '--02-29' }, keys, [], TZ);
    const startsAt = change?.kind === 'create' ? change.startsAt.toISOString() : '';
    const days = (year: number) =>
      listOccurrences(
        { startsAt, allDay: true, rrule: FIELD_EVENT_RRULE },
        { from: { year, month: 2, day: 1 }, to: { year, month: 3, day: 1 } },
        TZ,
      ).map((occurrence) => occurrence.occursOn);
    expect(days(2027)).toEqual(['2027-02-28']);
    expect(days(2028)).toEqual(['2028-02-29']);
  });
});
