import { formatRecurrenceRule } from '@recto/core';
import { Chip, Text } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { describeRepetition } from '../describe-repetition';
import { useRepetition } from '../hooks/use-repetition';
import type { EventRow } from '../queries';
import { CustomRepetitionForm } from './custom-repetition-form';

/** How an event repeats: one tap for the usual options, a form for the rest (rule 6). */
export function RepetitionSection({ event }: { event: EventRow }) {
  const { t, i18n } = useTranslation();
  const repetition = useRepetition(event);
  const [isCustom, setIsCustom] = useState(false);
  const presetKey = repetition.presets.find(
    (preset) => formatRecurrenceRule(preset.rule) === repetition.rrule,
  )?.key;

  return (
    <View style={styles.section}>
      <Text variant="caption" font="bodyStrong" accessibilityRole="header">
        {t('repeat.title')}
      </Text>
      {repetition.rule ? (
        <Text variant="caption" tone="muted">
          {describeRepetition(repetition.rule, t, i18n.language)}
        </Text>
      ) : null}
      <View style={styles.row}>
        <Chip
          label={t('repeat.noneShort')}
          selected={!repetition.rule}
          onPress={() => void repetition.save(null)}
        />
        {repetition.presets.map((preset) => (
          <Chip
            key={preset.key}
            testID={`repeat-${preset.key}`}
            label={t(`repeat.preset.${preset.key}`)}
            selected={presetKey === preset.key}
            onPress={() => void repetition.save(preset.rule)}
          />
        ))}
        <Chip
          testID="repeat-custom"
          label={t('repeat.custom')}
          selected={isCustom || (repetition.rule !== undefined && presetKey === undefined)}
          onPress={() => {
            setIsCustom(!isCustom);
          }}
        />
      </View>
      {isCustom ? (
        <CustomRepetitionForm
          repetition={repetition}
          onDone={() => {
            setIsCustom(false);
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
