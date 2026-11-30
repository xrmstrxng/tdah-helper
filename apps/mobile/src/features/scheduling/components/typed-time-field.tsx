import { Button, Chip, Text, TextField } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { formatWhen } from '../format-when';
import { useDateParser } from '../hooks/use-date-parser';
import type { When } from '../repository';

interface TypedTimeFieldProps {
  /** The day already picked; the time goes on it. */
  day: When;
  onPick: (when: When) => void;
}

/**
 * A time typed in plain words ("15h", "9:30") for a day already picked (scheduling rule 31).
 * How the app understood it is shown as a chip; Save (or the chip, or the keyboard's Done)
 * confirms it.
 */
export function TypedTimeField({ day, onPick }: TypedTimeFieldProps) {
  const { t, i18n } = useTranslation();
  const { parseTime, withTime, timeZone } = useDateParser();
  const [typed, setTyped] = useState('');
  const time = typed.trim() === '' ? undefined : parseTime(typed);
  const timed = time ? withTime(day, time) : undefined;
  const confirm = () => {
    if (timed) onPick(timed);
  };
  return (
    <>
      <TextField
        testID="time-input"
        label={t('when.timeLabel')}
        hint={t('when.timeHint')}
        value={typed}
        onChangeText={setTyped}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={confirm}
      />
      {timed ? (
        <View style={styles.row}>
          <Chip
            testID="time-confirm"
            label={formatWhen(timed, i18n.language, timeZone)}
            selected
            onPress={confirm}
          />
          <Button testID="time-save" label={t('when.save')} onPress={confirm} />
        </View>
      ) : typed.trim() !== '' ? (
        <Text tone="muted" variant="caption">
          {t('when.timeNotUnderstood')}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
});
