import type { FieldType } from '@echodump/contracts';
import { TextField } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import type { useFieldInput } from '../hooks/use-field-input';

interface FieldInputProps {
  label: string;
  type: FieldType;
  input: ReturnType<typeof useFieldInput>;
  onSubmit: () => void;
}

/** One text box for every field type, with a hint saying what is expected. */
export function FieldInput({ label, type, input, onSubmit }: FieldInputProps) {
  const { t } = useTranslation();
  const hint =
    type === 'date' ? t('people.dateHint') : type === 'list' ? t('people.listHint') : undefined;
  return (
    <TextField
      label={label}
      value={input.text}
      onChangeText={input.setText}
      hint={hint}
      error={input.isInvalid ? t('people.invalidValue') : undefined}
      keyboardType={type === 'number' || type === 'date' ? 'numbers-and-punctuation' : 'default'}
      returnKeyType="done"
      onSubmitEditing={onSubmit}
    />
  );
}
