import { Button, Text, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';
import type { CaptureSuggestion } from '../capture-shortcuts';
import type { CaptureResult } from '../hooks/use-capture-note';
import { useCaptureSuggestions } from '../hooks/use-capture-suggestions';

interface CaptureSuggestionsProps {
  result: CaptureResult;
  onDone: () => void;
}

/** After saving: one tap per offer, nothing happens without it (notes and collections rule 21). */
export function CaptureSuggestions({ result, onDone }: CaptureSuggestionsProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const offers = useCaptureSuggestions(result);
  const labelOf = (suggestion: CaptureSuggestion) => {
    if (suggestion.kind === 'link-person') {
      return t('capture.linkPerson', { name: suggestion.name });
    }
    if (suggestion.kind === 'create-person') {
      return t('capture.createPerson', { name: suggestion.name });
    }
    if (suggestion.kind === 'create-collection') {
      return t('capture.createCollection', { name: suggestion.name });
    }
    return t('capture.createNote', { title: suggestion.title });
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text variant="title">{t('capture.saved')}</Text>
      {offers.suggestions.map((suggestion) => (
        <Button
          key={`${suggestion.kind}:${suggestion.kind === 'create-note' ? suggestion.title : suggestion.name}`}
          label={labelOf(suggestion)}
          variant="secondary"
          onPress={() => void offers.accept(suggestion)}
        />
      ))}
      <Button testID="capture-suggestions-done" label={t('capture.done')} onPress={onDone} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 12, maxWidth: 480, width: '100%', alignSelf: 'center' },
});
