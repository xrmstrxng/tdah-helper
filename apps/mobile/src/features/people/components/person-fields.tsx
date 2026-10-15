import { Text } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { usePersonFields } from '../hooks/use-person-fields';
import { CustomFieldForm } from './custom-field-form';
import { FieldInviteCard } from './field-invite-card';
import { PersonFieldRow } from './person-field-row';

/** The person's details: only what is filled (rule 5), plus the optional invite card. */
export function PersonFields({ personId }: { personId: string }) {
  const { t } = useTranslation();
  const fields = usePersonFields(personId);
  if (fields.isLoading) return null;
  return (
    <View style={styles.section}>
      {fields.filled.length > 0 ? <Text font="bodyStrong">{t('people.details')}</Text> : null}
      {fields.filled.map((field) => (
        <PersonFieldRow
          key={field.key}
          field={field}
          onSave={(value) => fields.save(field.key, value)}
        />
      ))}
      {fields.question ? (
        <FieldInviteCard
          // A new question starts with an empty box.
          key={fields.question.key}
          question={fields.question}
          onSave={(value) => {
            if (fields.question) void fields.save(fields.question.key, value);
          }}
          onSkip={() => {
            if (fields.question) fields.skip(fields.question.key);
          }}
          onNeverAsk={() => {
            if (fields.question) void fields.neverAsk(fields.question.key);
          }}
        />
      ) : null}
      <CustomFieldForm onAdd={(label, value) => fields.addCustom(label, 'text', value)} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
});
