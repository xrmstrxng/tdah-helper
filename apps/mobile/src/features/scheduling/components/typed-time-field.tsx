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
  /** The field is done with: Save, the chip or the keyboard's Done. */
  onDone: () => void;
}

/**
 * A time typed in plain words ("15h", "9:30") for a day already picked (scheduling rule 31).
 * The time applies as soon as it is understood, so saving the note right away keeps it; the
 * chip shows how the app read it, and Save only closes the field.
 */
export function TypedTimeField({ day, onPick, onDone }: TypedTimeFieldProps) {
  const { t, i18n } = useTranslation();
  const { parseTime, withTime, timeZone } = useDateParser();
  const [typed, setTyped] = useState('');
  const time = typed.trim() === '' ? undefined : parseTime(typed);
  const timed = time ? withTime(day, time) : undefined;
  const change = (text: string) => {
    setTyped(text);
    const read = parseTime(text);
    if (read) onPick(withTime(day, read));
  };
  return (
    <>
      <TextField
        testID="time-input"
        label={t('when.timeLabel')}
        hint={t('when.timeHint')}
        value={typed}
        onChangeText={change}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={onDone}
      />
      {timed ? (
        <View style={styles.row}>
          <Chip
            testID="time-confirm"
            label={formatWhen(timed, i18n.language, timeZone)}
            selected
            onPress={onDone}
          />
          <Button testID="time-save" label={t('when.save')} onPress={onDone} />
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
