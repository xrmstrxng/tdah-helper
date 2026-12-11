import { renderHook } from '@testing-library/react-native';
import { initI18n } from '../../../i18n/i18n';
import { useToday } from './use-today';

initI18n();

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));
jest.mock('../../../shared/auth/use-user-time-zone', () => ({
  useUserTimeZone: () => 'America/Sao_Paulo',
}));
const mockEvents = [
  {
    id: 'e1',
    note_id: 'n1',
    collection_id: null,
    source: 'note',
    starts_at: '2027-10-14T18:00:00.000Z',
    all_day: 0,
    rrule: null,
    travel_minutes: 30,
    nag_until_done: 0,
    done_at: null,
    note_title: 'Dentista',
    note_content: '',
    note_priority: 'normal',
    is_bill: 0,
    person_name: null,
  },
];
const mockDb = {};
jest.mock('@powersync/react', () => ({
  usePowerSync: () => mockDb,
  useQuery: (sql: string) => ({
    data: sql.includes('FROM events') ? mockEvents : [],
    isLoading: false,
  }),
}));

describe('useToday', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2027-10-14T13:00:00.000Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("lists today's commitment with its title and counts down to the time to leave", async () => {
    const { result } = await renderHook(() => useToday());
    expect(result.current.today.map((item) => item.title)).toEqual(['Dentista']);
    expect(result.current.next?.leaveAt.toISOString()).toBe('2027-10-14T17:30:00.000Z');
  });
});
