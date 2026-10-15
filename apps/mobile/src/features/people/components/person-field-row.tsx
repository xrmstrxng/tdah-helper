import { Button, Text } from '@echodump/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { formatFieldValue } from '../field-values';
import { useFieldInput } from '../hooks/use-field-input';
import type { PersonField } from '../hooks/use-person-fields';
import { FieldInput } from './field-input';

interface PersonFieldRowProps {
  field: PersonField;
  onSave: (value: unknown) => Promise<void>;
}

/** A filled field: label and value, editable in place. Removing it hides it again. */
export function PersonFieldRow({ field, onSave }: PersonFieldRowProps) {
  const { t, i18n } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const input = useFieldInput(field.type, field.value);

  if (!isEditing) {
    return (
      <View style={styles.row}>
        <View style={styles.text}>
          <Text variant="caption" tone="muted">
            {field.label}
          </Text>
          <Text>{formatFieldValue(field.value, i18n.language)}</Text>
        </View>
        <Button
          label={t('people.edit')}
          variant="quiet"
          onPress={() => {
            setIsEditing(true);
          }}
        />
      </View>
    );
  }

  const save = () => {
    const value = input.read();
    if (value === undefined) return;
    void onSave(value).then(() => {
      setIsEditing(false);
    });
  };
  return (
    <View style={styles.editing}>
      <FieldInput label={field.label} type={field.type} input={input} onSubmit={save} />
      <View style={styles.actions}>
        <Button label={t('people.save')} onPress={save} />
        <Button label={t('people.remove')} variant="quiet" onPress={() => void onSave(undefined)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  editing: { gap: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
