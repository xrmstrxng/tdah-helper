import { Button, Text, TextField } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { getErrorTranslationKey, type ErrorTranslationKey } from '../../../shared/api/api-error';
import type { useCollection } from '../hooks/use-collection';
import { DefaultPriorityPicker } from './default-priority-picker';
import { MoveCollectionPicker } from './move-collection-picker';

interface CollectionOptionsProps {
  collection: ReturnType<typeof useCollection>;
}

/** Rename, pin, keep images offline, resurfacing, comfort, lock, move and delete. System collections can do all but delete (rule 15). */
export function CollectionOptions({ collection }: CollectionOptionsProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [name, setName] = useState(collection.name);
  const [isMoving, setIsMoving] = useState(false);
  const [error, setError] = useState<ErrorTranslationKey | undefined>(undefined);
  const [lockMessage, setLockMessage] = useState<'lock.unavailable' | undefined>(undefined);

  async function run(action: () => Promise<void>) {
    try {
      await action();
      setError(undefined);
    } catch (caught) {
      setError(getErrorTranslationKey(caught));
    }
  }

  return (
    <View style={styles.options}>
      <TextField
        label={t('collections.name')}
        value={name}
        onChangeText={setName}
        error={error ? t(error) : undefined}
        returnKeyType="done"
        onSubmitEditing={() => void run(() => collection.rename(name))}
      />
      <Button
        label={t('collections.rename')}
        variant="secondary"
        disabled={name.trim() === '' || name === collection.name}
        onPress={() => void run(() => collection.rename(name))}
      />
      <Button
        label={collection.isPinned ? t('collections.unpin') : t('collections.pin')}
        variant="secondary"
        onPress={() => void run(collection.togglePinned)}
      />
      <Button
        testID="collection-images-offline"
        label={
          collection.keepsImagesOffline
            ? t('collections.stopImagesOffline')
            : t('collections.keepImagesOffline')
        }
        variant="secondary"
        accessibilityState={{ checked: collection.keepsImagesOffline }}
        onPress={() => void run(collection.toggleImagesOffline)}
      />
      <Button
        testID="collection-resurfacing"
        label={collection.isResurfacing ? t('resurfacing.unmark') : t('resurfacing.mark')}
        variant="secondary"
        accessibilityState={{ checked: collection.isResurfacing }}
        onPress={() => void run(collection.toggleResurfacing)}
      />
      <Button
        testID="collection-comfort"
        label={collection.isComfort ? t('comfort.unmark') : t('comfort.mark')}
        variant="secondary"
        accessibilityState={{ checked: collection.isComfort }}
        onPress={() => void run(collection.toggleComfort)}
      />
      <Button
        testID="collection-lock"
        label={collection.isLocked ? t('lock.unlockCollection') : t('lock.lockCollection')}
        variant="secondary"
        accessibilityState={{ checked: collection.isLocked }}
        onPress={() =>
          void (async () => {
            const result = await collection.toggleLocked();
            setLockMessage(result === 'unavailable' ? 'lock.unavailable' : undefined);
          })()
        }
      />
      {lockMessage ? (
        <Text tone="muted" variant="caption" accessibilityRole="alert">
          {t(lockMessage)}
        </Text>
      ) : null}
      <DefaultPriorityPicker
        value={collection.defaultPriority}
        onChange={collection.setDefaultPriority}
      />
      {/* People stay at the top level; their sections live inside them. */}
      {collection.isProfile ? null : (
        <Button
          label={t('collections.move')}
          variant="secondary"
          onPress={() => {
            setIsMoving(!isMoving);
          }}
        />
      )}
      {isMoving ? (
        <MoveCollectionPicker
          targets={collection.moveTargets}
          onPick={(parentId) => {
            setIsMoving(false);
            void run(() => collection.moveTo(parentId));
          }}
        />
      ) : null}
      {collection.isSystem ? null : (
        <Button
          testID="collection-delete"
          label={t('notes.moveToTrash')}
          variant="quiet"
          onPress={() =>
            void run(async () => {
              await collection.moveToTrash();
              router.back();
            })
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: 12 },
});
