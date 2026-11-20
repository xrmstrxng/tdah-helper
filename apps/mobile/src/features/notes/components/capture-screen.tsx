import { Button, Text, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useCaptureNote, type CaptureResult } from '../hooks/use-capture-note';
import { CaptureCollectionChips } from './capture-collection-chips';
import { CaptureComposer } from './capture-composer';
import { CaptureModeSwitch, type CaptureMode } from './capture-mode-switch';
import { CaptureSuggestions } from './capture-suggestions';
import { ListButtons } from './list-buttons';

interface CaptureScreenProps {
  collectionId?: string | undefined;
  /** Shown after About and Spaces, such as "Bring it back". Composed by the route. */
  extra?: ReactNode;
  /** The text as it changes, for whoever reads dates from it. */
  onTextChange?: (text: string) => void;
  /** Runs once the note exists, before leaving: for example to save its echo. */
  onSaved?: (noteId: string) => Promise<void>;
}

/**
 * Capture in under 3 seconds: a sheet with the keyboard up, and nothing below the text is
 * mandatory (principle 1).
 */
export function CaptureScreen({ collectionId, extra, onTextChange, onSaved }: CaptureScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const capture = useCaptureNote(collectionId);
  const [mode, setMode] = useState<CaptureMode>('text');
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
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Button label={t('capture.cancel')} variant="quiet" onPress={leave} />
        <Text font="bodyStrong" accessibilityRole="header">
          {t('createNote.title')}
        </Text>
        <Button
          testID="capture-done"
          label={t('capture.save')}
          variant="accent"
          onPress={() => void finish()}
        />
      </View>
      <SyncStatus />
      {capture.isRestored ? (
        <ScrollView contentContainerStyle={styles.fields} keyboardShouldPersistTaps="handled">
          <CaptureModeSwitch mode={mode} onChange={setMode} />
          {mode === 'text' ? (
            <ListButtons text={capture.content} onChange={capture.setContent} />
          ) : null}
          <CaptureComposer mode={mode} value={capture.content} onChangeText={capture.setContent} />
          <CaptureCollectionChips
            selectedIds={capture.collectionIds}
            onChange={capture.setCollectionIds}
          />
          {extra}
        </ScrollView>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fields: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40, gap: 22 },
});
