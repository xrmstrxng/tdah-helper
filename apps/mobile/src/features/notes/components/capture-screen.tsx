import { Button, typeScale, useTheme } from '@echodump/ui';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from '@echodump/contracts';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useCaptureNote, type CaptureResult } from '../hooks/use-capture-note';
import { CaptureSuggestions } from './capture-suggestions';

interface CaptureScreenProps {
  collectionId?: string | undefined;
  /** Shown under the text, such as the date chips. Composed by the route. */
  extra?: ReactNode;
  /** Title and content as they change, for whoever reads dates from them. */
  onTextChange?: (text: string) => void;
  /** Runs once the note exists, before leaving: for example to save its date. */
  onSaved?: (noteId: string) => Promise<void>;
}

/** Capture in under 3 seconds: the keyboard is up and nothing is mandatory (principle 1). */
export function CaptureScreen({ collectionId, extra, onTextChange, onSaved }: CaptureScreenProps) {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const router = useRouter();
  const capture = useCaptureNote(collectionId);
  const [saved, setSaved] = useState<CaptureResult | undefined>(undefined);

  // An effect event: a new callback from the parent does not re-run the effect.
  const reportText = useEffectEvent((text: string) => {
    onTextChange?.(text);
  });
  useEffect(() => {
    reportText(`${capture.title}\n${capture.content}`);
  }, [capture.title, capture.content]);

  // Opened straight from a link or shortcut there is nothing to go back to: go Home instead.
  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  async function finish() {
    const result = await capture.finish();
    if (result) await onSaved?.(result.noteId);
    if (result && result.suggestions.length > 0) setSaved(result);
    else leave();
  }

  if (saved) {
    return <CaptureSuggestions result={saved} onDone={leave} />;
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
          {extra}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fields: { flex: 1, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16, gap: 8 },
  title: { paddingVertical: 8 },
  content: { flex: 1, paddingVertical: 8 },
});
