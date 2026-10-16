import { Chip, Text, TextField } from '@echodump/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatWhen } from '../format-when';
import { useDateParser } from '../hooks/use-date-parser';
import type { When } from '../repository';

/** A date typed in plain words, confirmed by tapping how the app understood it. */
export function TypedDateField({ onPick }: { onPick: (when: When) => void }) {
  const { t, i18n } = useTranslation();
  const { parse, timeZone } = useDateParser();
  const [typed, setTyped] = useState('');
  const typedWhen = typed.trim() === '' ? undefined : parse(typed);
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
        onSubmitEditing={() => {
          if (typedWhen) onPick(typedWhen);
        }}
      />
      {typedWhen ? (
        <Chip
          testID="date-confirm"
          label={formatWhen(typedWhen, i18n.language, timeZone)}
          onPress={() => {
            onPick(typedWhen);
          }}
        />
      ) : typed.trim() !== '' ? (
        <Text tone="muted" variant="caption">
          {t('when.notUnderstood')}
        </Text>
      ) : null}
    </>
  );
}
