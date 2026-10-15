import { Button, Text, radius, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useFieldInput } from '../hooks/use-field-input';
import type { PersonField } from '../hooks/use-person-fields';
import { FieldInput } from './field-input';

interface FieldInviteCardProps {
  question: PersonField;
  onSave: (value: unknown) => void;
  onSkip: () => void;
  onNeverAsk: () => void;
}

/** One optional question at a time, always with a way out (people and tags rules 8 and 9). */
export function FieldInviteCard({ question, onSave, onSkip, onNeverAsk }: FieldInviteCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const input = useFieldInput(question.type, undefined);
  const save = () => {
    const value = input.read();
    if (value !== undefined) onSave(value);
  };
  return (
    <View
      testID="field-invite"
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Text variant="caption" tone="muted">
        {t('people.inviteTitle')}
      </Text>
      <FieldInput label={question.label} type={question.type} input={input} onSubmit={save} />
      <View style={styles.actions}>
        <Button label={t('people.save')} onPress={save} />
        <Button
          testID="field-invite-skip"
          label={t('people.skip')}
          variant="quiet"
          onPress={onSkip}
        />
        <Button label={t('people.neverAsk')} variant="quiet" onPress={onNeverAsk} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, padding: 16, borderRadius: radius.card, borderWidth: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
});
