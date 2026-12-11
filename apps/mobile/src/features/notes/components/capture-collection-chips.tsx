import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useCaptureCollections, type CaptureCollection } from '../hooks/use-capture-collections';

interface CaptureCollectionChipsProps {
  selectedIds: readonly string[];
  onChange: (ids: readonly string[]) => void;
}

/**
 * "About": one person or other profile the note is about. "Spaces": any collections, like the
 * # shortcut. Both only put the note in collections; nothing is required.
 */
export function CaptureCollectionChips({ selectedIds, onChange }: CaptureCollectionChipsProps) {
  const { t } = useTranslation();
  const { about, spaces } = useCaptureCollections();
  const selected = new Set(selectedIds);
  const aboutIds = new Set(about.map((choice) => choice.id));

  const pickAbout = (choice: CaptureCollection) => {
    const others = selectedIds.filter((id) => !aboutIds.has(id));
    onChange(selected.has(choice.id) ? others : [choice.id, ...others]);
  };
  const toggleSpace = (choice: CaptureCollection) => {
    onChange(
      selected.has(choice.id)
        ? selectedIds.filter((id) => id !== choice.id)
        : [...selectedIds, choice.id],
    );
  };

  return (
    <>
      {about.length > 0 ? (
        <View style={styles.section}>
          <Text variant="label" tone="muted" accessibilityRole="header">
            {t('capture.about')}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
          >
            {about.map((choice) => (
              <Chip
                key={choice.id}
                label={choice.name}
                selected={selected.has(choice.id)}
                onPress={() => {
                  pickAbout(choice);
                }}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}
      {spaces.length > 0 ? (
        <View style={styles.section}>
          <Text variant="label" tone="muted" accessibilityRole="header">
            {t('capture.spaces')}
          </Text>
          <View style={styles.wrap}>
            {spaces.map((choice) => (
              <Chip
                key={choice.id}
                label={`#${choice.name}`}
                selected={selected.has(choice.id)}
                onPress={() => {
                  toggleSpace(choice);
                }}
              />
            ))}
          </View>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  row: { gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
