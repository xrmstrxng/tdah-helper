import { Button } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { PostponeOutcome } from '../postpone-occurrence';
import type { When } from '../repository';
import { PostponePicker, type PostponeMessage } from './postpone-picker';

interface PostponeControlProps {
  testID: string;
  onPostpone: (when: When) => Promise<PostponeOutcome>;
}

/**
 * "Postpone" and, once tapped, the picker under the action row (it takes the full width of
 * a wrapping row). A refused pick keeps the picker open and says why (scheduling rule 20).
 */
export function PostponeControl({ testID, onPostpone }: PostponeControlProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState<PostponeMessage | undefined>(undefined);
  const postpone = async (when: When) => {
    if ((await onPostpone(when)) === 'in-the-past') setMessage('occurrence.postponePast');
    else setIsOpen(false);
  };
  return (
    <>
      <Button
        testID={testID}
        label={t('occurrence.postpone')}
        variant="secondary"
        accessibilityState={{ expanded: isOpen }}
        onPress={() => {
          setMessage(undefined);
          setIsOpen(!isOpen);
        }}
      />
      {isOpen ? (
        <View style={styles.picker}>
          <PostponePicker
            message={message}
            onPick={(when) => void postpone(when)}
            onCancel={() => {
              setIsOpen(false);
            }}
          />
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  picker: { width: '100%', marginTop: 4 },
});
