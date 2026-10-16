import { formatRecurrenceRule, parseRecurrenceRule } from '@echodump/core';
import i18next from 'i18next';
import { initI18n } from '../../i18n/i18n';
import { buildCustomRule, type CustomRuleInput } from './build-custom-rule';
import { describeRepetition } from './describe-repetition';

initI18n();

const input: CustomRuleInput = {
  frequency: 'weekly',
  intervalText: '2',
  weekdays: [1, 3],
  byWeekday: false,
  start: { monthDay: 29, weekdayPosition: { weekday: 5, position: -1 } },
  end: {},
};

describe('buildCustomRule (scheduling rule 6)', () => {
  it('builds every 2 weeks on chosen days', () => {
    const rule = buildCustomRule(input);
    expect(rule && formatRecurrenceRule(rule)).toBe('FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE');
  });

  it('builds the last Friday of the month, ending after 6 times', () => {
    const rule = buildCustomRule({
      ...input,
      frequency: 'monthly',
      intervalText: '1',
      byWeekday: true,
      end: { count: 6 },
    });
    expect(rule && formatRecurrenceRule(rule)).toBe('FREQ=MONTHLY;BYDAY=-1FR;COUNT=6');
  });

  it('waits while the form is incomplete', () => {
    expect(buildCustomRule({ ...input, weekdays: [] })).toBeUndefined();
    expect(buildCustomRule({ ...input, intervalText: '0' })).toBeUndefined();
    expect(buildCustomRule({ ...input, intervalText: 'abc' })).toBeUndefined();
  });
});

describe('describeRepetition', () => {
  it('reads like a sentence in each language', async () => {
    const rule = parseRecurrenceRule('FREQ=MONTHLY;BYMONTHDAY=31;UNTIL=20271231');
    await i18next.changeLanguage('pt-BR');
    expect(describeRepetition(rule, i18next.t, 'pt-BR')).toBe(
      'Todo mês no dia 31, até 31 de dez. de 2027',
    );
    await i18next.changeLanguage('en');
    expect(
      describeRepetition(parseRecurrenceRule('FREQ=DAILY;INTERVAL=3;COUNT=5'), i18next.t, 'en'),
    ).toBe('Every 3 days, 5 times');
  });
});
