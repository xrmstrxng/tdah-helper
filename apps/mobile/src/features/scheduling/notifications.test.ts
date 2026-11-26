import { planNotifications } from '@recto/core';
import i18next from 'i18next';
import { initI18n } from '../../i18n/i18n';
import { buildNotificationText } from './notification-texts';
import type { SchedulableEventRow } from './queries';
import { toSchedulableEvents } from './schedulable-events';

initI18n();

const TZ = 'America/Sao_Paulo';
const NOW = new Date('2027-10-14T13:00:00.000Z');
const row = (extra: Partial<SchedulableEventRow>): SchedulableEventRow => ({
  id: 'e1',
  note_id: 'n1',
  collection_id: null,
  source: 'note',
  starts_at: '2027-10-15T18:00:00.000Z',
  all_day: 0,
  rrule: null,
  travel_minutes: null,
  nag_until_done: 0,
  done_at: null,
  note_title: null,
  note_content: 'Dentista\nlevar exames',
  note_priority: 'normal',
  is_bill: 0,
  person_name: null,
  source_field: null,
  ...extra,
});
const plan = (rows: SchedulableEventRow[]) =>
  planNotifications(toSchedulableEvents(rows, [{ event_id: 'e1', offset_minutes: 60 }], []), {
    now: NOW,
    timeZone: TZ,
  });

describe('notifications from local rows (reminders rules 12 to 15)', () => {
  beforeAll(async () => {
    await i18next.changeLanguage('pt-BR');
  });

  it('uses the note first line as the title and the local time in the body', () => {
    const [item] = plan([row({})]);
    expect(item?.fireAt.toISOString()).toBe('2027-10-15T17:00:00.000Z');
    const context = { t: i18next.t, locale: 'pt-BR', timeZone: TZ };
    expect(item && buildNotificationText(item, row({}), context)).toEqual({
      title: 'Dentista',
      body: 'Às 15:00',
    });
  });

  it('says it is time to leave when the event has travel time', () => {
    const travel = row({ travel_minutes: 30 });
    const [item] = plan([travel]);
    const context = { t: i18next.t, locale: 'pt-BR', timeZone: TZ };
    expect(item && buildNotificationText(item, travel, context).body).toBe(
      'Hora de sair para chegar às 15:00',
    );
  });

  it('names the person on a birthday', () => {
    const birthday = row({
      source: 'person_field',
      note_id: null,
      collection_id: 'p1',
      person_name: 'Bia',
      all_day: 1,
      rrule: 'FREQ=YEARLY',
      starts_at: '2000-10-15T03:00:00.000Z',
    });
    const events = toSchedulableEvents([birthday], [{ event_id: 'e1', offset_minutes: 0 }], []);
    expect(events[0]?.type).toBe('birthday');
    const [item] = planNotifications(events, { now: NOW, timeZone: TZ });
    expect(
      item &&
        buildNotificationText(item, birthday, { t: i18next.t, locale: 'pt-BR', timeZone: TZ }),
    ).toEqual({
      title: 'Bia',
      body: 'Aniversário hoje',
    });
  });
});
