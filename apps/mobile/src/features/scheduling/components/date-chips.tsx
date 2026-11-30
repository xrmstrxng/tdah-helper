import { calculateLocalDayStart } from '@recto/core';
import { Chip } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { formatWhen } from '../format-when';
import { useDateParser } from '../hooks/use-date-parser';
import { TypedDateField } from './typed-date-field';
import { TypedTimeField } from './typed-time-field';
import type { When } from '../repository';

interface DateChipsProps {
  when: When | undefined;
  /** Filled from words typed in the note: shown as a suggestion with one-tap undo. */
  isPrefilled?: boolean;
  onPick: (when: When) => void;
  onClear: () => void;
}

/**
 * Optional date for a note: Today, Tomorrow, or typed in plain words ("sexta 15h"). Nothing
 * forces a date; a note without one is still a note (scheduling rule 1). A day picked without
 * a time offers one ("Time"), never requires it (rule 31).
 */
export function DateChips({ when, isPrefilled = false, onPick, onClear }: DateChipsProps) {
  const { t, i18n } = useTranslation();
  const { timeZone } = useDateParser();
  const [isTyping, setIsTyping] = useState(false);
  const [isTypingTime, setIsTypingTime] = useState(false);
  const pickDay = (daysAhead: number) => {
    onPick({ startsAt: calculateLocalDayStart(new Date(), timeZone, daysAhead), allDay: true });
  };

  if (when) {
    return (
      <View style={styles.section}>
        <View style={styles.row}>
          <Chip
            testID="date-chip"
            label={formatWhen(when, i18n.language, timeZone)}
            selected
            disabled
          />
          {when.allDay ? (
            <Chip
              testID="time-add"
              label={t('when.addTime')}
              selected={isTypingTime}
              onPress={() => {
                setIsTypingTime(!isTypingTime);
              }}
            />
          ) : null}
          <Chip
            testID="date-clear"
            label={isPrefilled ? t('when.undo') : t('when.remove')}
            onPress={onClear}
          />
        </View>
        {isTypingTime && when.allDay ? (
          <TypedTimeField
            day={when}
            onPick={(timed) => {
              setIsTypingTime(false);
              onPick(timed);
            }}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <Chip
          label={t('when.today')}
          onPress={() => {
            pickDay(0);
          }}
        />
        <Chip
          label={t('when.tomorrow')}
          onPress={() => {
            pickDay(1);
          }}
        />
        <Chip
          testID="date-type"
          label={t('when.other')}
          onPress={() => {
            setIsTyping(!isTyping);
          }}
        />
      </View>
      {isTyping ? <TypedDateField onPick={onPick} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
