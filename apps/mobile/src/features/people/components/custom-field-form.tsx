import { Button, TextField } from '@echodump/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

interface CustomFieldFormProps {
  onAdd: (label: string, value: string) => Promise<void>;
}

/** A detail the suggestions do not cover: a name and a value, saved as text. */
export function CustomFieldForm({ onAdd }: CustomFieldFormProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');
  const canSave = label.trim() !== '' && value.trim() !== '';

  async function add() {
    if (!canSave) return;
    await onAdd(label.trim(), value.trim());
    setLabel('');
    setValue('');
    setIsOpen(false);
  }

  if (!isOpen) {
    return (
      <Button
        label={t('people.addField')}
        variant="quiet"
        style={styles.open}
        onPress={() => {
          setIsOpen(true);
        }}
      />
    );
  }
  return (
    <View style={styles.form}>
      <TextField label={t('people.fieldName')} value={label} onChangeText={setLabel} autoFocus />
      <TextField
        label={t('people.fieldValue')}
        value={value}
        onChangeText={setValue}
        returnKeyType="done"
        onSubmitEditing={() => void add()}
      />
      <Button label={t('people.save')} disabled={!canSave} onPress={() => void add()} />
    </View>
  );
}

const styles = StyleSheet.create({
  open: { alignSelf: 'flex-start' },
  form: { gap: 8 },
});
