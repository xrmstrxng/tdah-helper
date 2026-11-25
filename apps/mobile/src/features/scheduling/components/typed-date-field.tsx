import { Button, Chip, Text, TextField } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { formatWhen } from '../format-when';
import { useDateParser } from '../hooks/use-date-parser';
import type { When } from '../repository';

/**
 * A date typed in plain words. How the app understood it is shown as a chip; Save (or a tap
 * on the chip, or the keyboard's Done) confirms it. Save was added on 2026-11-25: the
 * maintainer could not tell that the chip was the way to confirm.
 */
export function TypedDateField({ onPick }: { onPick: (when: When) => void }) {
  const { t, i18n } = useTranslation();
  const { parse, timeZone } = useDateParser();
  const [typed, setTyped] = useState('');
  const typedWhen = typed.trim() === '' ? undefined : parse(typed);
  const confirm = () => {
    if (typedWhen) onPick(typedWhen);
  };
  return (
    <>
      <TextField
        testID="date-input"
        label={t('when.label')}
        hint={t('when.hint')}
        value={typed}
        onChangeText={setTyped}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={confirm}
      />
      {typedWhen ? (
        <View style={styles.row}>
          <Chip
            testID="date-confirm"
            label={formatWhen(typedWhen, i18n.language, timeZone)}
            selected
            onPress={confirm}
          />
          <Button testID="date-save" label={t('when.save')} onPress={confirm} />
        </View>
      ) : typed.trim() !== '' ? (
        <Text tone="muted" variant="caption">
          {t('when.notUnderstood')}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
});
