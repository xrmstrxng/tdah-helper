import { Chip, Text } from '@recto/ui';
import { StyleSheet, View } from 'react-native';

export interface Choice<T> {
  value: T;
  label: string;
}

interface ChoiceRowProps<T> {
  label: string;
  hint?: string;
  choices: readonly Choice<T>[];
  value: T;
  testID?: string;
  onChange: (value: T) => void;
}

/** A setting as a row of chips; the picked one is filled. */
export function ChoiceRow<T extends string | number | boolean | null>({
  label,
  hint,
  choices,
  value,
  testID,
  onChange,
}: ChoiceRowProps<T>) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text font="bodyStrong">{label}</Text>
      {hint ? (
        <Text variant="caption" tone="muted">
          {hint}
        </Text>
      ) : null}
      <View style={styles.chips}>
        {choices.map((choice) => (
          <Chip
            key={String(choice.value)}
            testID={testID ? `${testID}-${String(choice.value)}` : undefined}
            label={choice.label}
            selected={choice.value === value}
            onPress={() => {
              onChange(choice.value);
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
