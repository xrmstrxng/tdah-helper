import { Button, typeScale, useTheme } from '@echodump/ui';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from '@echodump/contracts';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useCaptureNote, type CaptureResult } from '../hooks/use-capture-note';
import { CaptureSuggestions } from './capture-suggestions';

/** Capture in under 3 seconds: the keyboard is up and nothing is mandatory (principle 1). */
export function CaptureScreen({ collectionId }: { collectionId?: string | undefined }) {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const router = useRouter();
  const capture = useCaptureNote(collectionId);
  const [saved, setSaved] = useState<CaptureResult | undefined>(undefined);

  async function finish() {
    const result = await capture.finish();
    if (result && result.suggestions.length > 0) setSaved(result);
    else router.back();
  }

  if (saved) {
    return (
      <CaptureSuggestions
        result={saved}
        onDone={() => {
          router.back();
        }}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              testID="capture-done"
              label={t('capture.done')}
              variant="quiet"
              onPress={() => void finish()}
            />
          ),
        }}
      />
      <SyncStatus />
      {capture.isRestored ? (
        <View style={styles.fields}>
          <TextInput
            value={capture.title}
            onChangeText={capture.setTitle}
            placeholder={t('capture.titlePlaceholder')}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t('capture.titlePlaceholder')}
            maxLength={NOTE_TITLE_MAX}
            returnKeyType="next"
            style={[typeScale.title, styles.title, { color: colors.text, fontFamily: fonts.title }]}
          />
          <TextInput
            value={capture.content}
            testID="capture-content"
            onChangeText={capture.setContent}
            placeholder={t('capture.contentPlaceholder')}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t('capture.contentPlaceholder')}
            maxLength={NOTE_CONTENT_MAX}
            multiline
            autoFocus
            textAlignVertical="top"
            style={[typeScale.body, styles.content, { color: colors.text, fontFamily: fonts.body }]}
          />
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fields: { flex: 1, paddingHorizontal: 24, paddingTop: 8, gap: 8 },
  title: { paddingVertical: 8 },
  content: { flex: 1, paddingVertical: 8 },
});
