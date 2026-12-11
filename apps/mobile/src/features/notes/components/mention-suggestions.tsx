import { suggestPeople } from '@recto/core';
import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

interface Person {
  id: string;
  name: string;
}

interface MentionSuggestionsProps {
  /** The letters typed after "@". */
  query: string;
  people: readonly Person[];
  onPick: (person: Person) => void;
}

/**
 * The people offered while an "@" is being typed (notes and collections rule 46): names
 * starting with the letters, A to Z. Nothing when nobody matches.
 */
export function MentionSuggestions({ query, people, onPick }: MentionSuggestionsProps) {
  const { t } = useTranslation();
  const matches = suggestPeople(query, people);
  if (matches.length === 0) return null;
  return (
    <View style={styles.section} testID="mention-suggestions">
      <Text variant="caption" tone="muted">
        {t('capture.mentionHint')}
      </Text>
      <View style={styles.row}>
        {matches.map((person) => (
          <Chip
            key={person.id}
            testID={`mention-${person.id}`}
            label={`@${person.name}`}
            onPress={() => {
              onPick(person);
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
