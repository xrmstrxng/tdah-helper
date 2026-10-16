import { toLocalDateTime, type LocalDate } from '@echodump/core';
import { Chip, TextField } from '@echodump/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useDateParser } from '../hooks/use-date-parser';

export interface RepetitionEnd {
  until?: LocalDate | undefined;
  count?: number | undefined;
}

type EndKind = 'never' | 'until' | 'count';

const END_KINDS: readonly EndKind[] = ['never', 'until', 'count'];

interface CustomRepetitionEndProps {
  end: RepetitionEnd;
  onChange: (end: RepetitionEnd) => void;
}

/** Optional end of a repetition: never, on a day typed in plain words, or after N times. */
export function CustomRepetitionEnd({ end, onChange }: CustomRepetitionEndProps) {
  const { t } = useTranslation();
  const { parse, timeZone } = useDateParser();
  const [kind, setKind] = useState<EndKind>(end.until ? 'until' : end.count ? 'count' : 'never');
  const [untilText, setUntilText] = useState('');
  const [countText, setCountText] = useState(end.count ? String(end.count) : '');

  return (
    <View style={styles.section}>
      <View style={styles.row}>
        {END_KINDS.map((option) => (
          <Chip
            key={option}
            label={t(`repeat.end.${option}`)}
            selected={kind === option}
            onPress={() => {
              setKind(option);
              onChange({});
            }}
          />
        ))}
      </View>
      {kind === 'until' ? (
        <TextField
          label={t('repeat.untilLabel')}
          hint={t('when.hint')}
          value={untilText}
          onChangeText={(text) => {
            setUntilText(text);
            const when = parse(text);
            onChange({ until: when ? toLocalDateTime(when.startsAt, timeZone) : undefined });
          }}
        />
      ) : null}
      {kind === 'count' ? (
        <TextField
          label={t('repeat.countLabel')}
          value={countText}
          keyboardType="number-pad"
          onChangeText={(text) => {
            setCountText(text);
            const count = Number(text);
            const isValid = Number.isInteger(count) && count >= 1 && count <= 999;
            onChange({ count: isValid ? count : undefined });
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
