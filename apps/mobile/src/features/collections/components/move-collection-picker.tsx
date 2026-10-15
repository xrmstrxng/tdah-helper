import { Text } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { MoveTarget } from '../hooks/use-collection';
import { CollectionRow } from './collection-row';

interface MoveCollectionPickerProps {
  targets: readonly MoveTarget[];
  onPick: (parentId: string | null) => void;
}

/** Only places the tree rules allow are offered, so a move never fails (rules 9 and 10). */
export function MoveCollectionPicker({ targets, onPick }: MoveCollectionPickerProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.picker}>
      <Text variant="caption" font="bodyStrong">
        {t('collections.moveTo')}
      </Text>
      {targets.map((target) => (
        <CollectionRow
          key={target.parentId ?? 'top'}
          name={target.name}
          depth={target.depth}
          onPress={() => {
            onPick(target.parentId);
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  picker: { gap: 8 },
});
