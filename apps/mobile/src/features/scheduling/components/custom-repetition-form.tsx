import type { Frequency } from '@echodump/core';
import { Button, Chip, Text, TextField } from '@echodump/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { buildCustomRule } from '../build-custom-rule';
import type { useRepetition } from '../hooks/use-repetition';
import { CustomRepetitionEnd, type RepetitionEnd } from './custom-repetition-end';
import { MonthlyModeChips } from './monthly-mode-chips';
import { WeekdayChips } from './weekday-chips';

interface CustomRepetitionFormProps {
  repetition: ReturnType<typeof useRepetition>;
  onDone: () => void;
}

const FREQUENCIES: readonly Frequency[] = ['daily', 'weekly', 'monthly', 'yearly'];

/** Every N days, weeks, months or years; chosen weekdays; a weekday position; an end. */
export function CustomRepetitionForm({ repetition, onDone }: CustomRepetitionFormProps) {
  const { t } = useTranslation();
  const current = repetition.rule;
  const [frequency, setFrequency] = useState<Frequency>(current?.frequency ?? 'weekly');
  const [intervalText, setIntervalText] = useState(String(current?.interval ?? 1));
  const [weekdays, setWeekdays] = useState(
    current?.weekdays.length ? current.weekdays : [repetition.weekday],
  );
  const [byWeekday, setByWeekday] = useState(Boolean(current?.weekdayPosition));
  const [end, setEnd] = useState<RepetitionEnd>({ until: current?.until, count: current?.count });
  const rule = buildCustomRule({
    frequency,
    intervalText,
    weekdays,
    byWeekday,
    start: {
      monthDay: repetition.monthDay,
      weekdayPosition: { weekday: repetition.weekday, position: repetition.weekdayPosition },
    },
    end,
  });

  return (
    <View style={styles.form}>
      <View style={styles.row}>
        {FREQUENCIES.map((option) => (
          <Chip
            key={option}
            label={t(`repeat.unit.${option}`)}
            selected={frequency === option}
            onPress={() => {
              setFrequency(option);
            }}
          />
        ))}
      </View>
      <TextField
        label={t('repeat.every')}
        value={intervalText}
        onChangeText={setIntervalText}
        keyboardType="number-pad"
      />
      {frequency === 'weekly' ? <WeekdayChips selected={weekdays} onChange={setWeekdays} /> : null}
      {frequency === 'monthly' ? (
        <MonthlyModeChips repetition={repetition} byWeekday={byWeekday} onChange={setByWeekday} />
      ) : null}
      <CustomRepetitionEnd end={end} onChange={setEnd} />
      {rule ? null : (
        <Text tone="muted" variant="caption">
          {t('repeat.invalid')}
        </Text>
      )}
      <Button
        testID="repeat-save"
        label={t('people.save')}
        disabled={!rule}
        onPress={() => {
          if (rule) void repetition.save(rule).then(onDone);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
