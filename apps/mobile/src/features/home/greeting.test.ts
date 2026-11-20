import { getGreetingKey } from './greeting';

describe('getGreetingKey', () => {
  it.each([
    [5, 'morning'],
    [11, 'morning'],
    [12, 'afternoon'],
    [17, 'afternoon'],
    [18, 'evening'],
    [0, 'evening'],
    [4, 'evening'],
  ] as const)('greets hour %i with %s', (hour, key) => {
    expect(getGreetingKey(hour)).toBe(key);
  });
});
