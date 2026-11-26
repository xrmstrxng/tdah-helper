import { completeMention, findMentionQuery } from '@recto/core';
import { Button, Text, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useCaptureCollections } from '../hooks/use-capture-collections';
import { useCaptureNote, type CaptureResult } from '../hooks/use-capture-note';
import { CaptureCollectionChips } from './capture-collection-chips';
import { CaptureComposer } from './capture-composer';
import { CapturePriority } from './capture-priority';
import { CaptureSuggestions } from './capture-suggestions';
import { MentionSuggestions } from './mention-suggestions';

interface CaptureScreenProps {
  collectionId?: string | undefined;
  /** Shown after About and Spaces, such as "Recap". Composed by the route. */
  extra?: ReactNode;
  /** The text as it changes, for whoever reads dates from it. */
  onTextChange?: (text: string) => void;
  /** Runs once the note exists, before leaving: for example to save its recap. */
  onSaved?: (noteId: string) => Promise<void>;
  /** Changes the text right before saving, such as removing a date that became the event. */
  cleanContent?: (content: string) => string;
  /** Right under the text, such as voice capture; `addText` appends to the note. */
  voice?: (addText: (text: string) => void) => ReactNode;
  /** Under the voice button: images picked before the note exists. */
  images?: ReactNode;
}

/**
 * Capture in under 3 seconds: a sheet with the keyboard up, and nothing below the text is
 * mandatory (principle 1).
 */
export function CaptureScreen({
  collectionId,
  extra,
  onTextChange,
  onSaved,
  cleanContent,
  voice,
  images,
}: CaptureScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const capture = useCaptureNote(collectionId);
  const [saved, setSaved] = useState<CaptureResult | undefined>(undefined);
  // Rule 46: "@le" offers Léo and Lena; picking one names them and puts the note on their page.
  const { people } = useCaptureCollections();
  const [cursor, setCursor] = useState(0);
  const mention = findMentionQuery(capture.content, cursor);
  const pickPerson = (person: { id: string; name: string }) => {
    if (!mention) return;
    const completed = completeMention(capture.content, mention, person.name);
    capture.setContent(completed.text);
    setCursor(completed.cursor);
    if (!capture.collectionIds.includes(person.id)) {
      capture.setCollectionIds([...capture.collectionIds, person.id]);
    }
  };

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

  const addText = (text: string) => {
    const current = capture.content.trimEnd();
    capture.setContent(current === '' ? text : `${current} ${text}`);
  };

  async function finish() {
    const result = await capture.finish(cleanContent);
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
          <CaptureComposer
            value={capture.content}
            onChangeText={capture.setContent}
            onSelectionChange={(event) => {
              setCursor(event.nativeEvent.selection.end);
            }}
          />
          {mention ? (
            <MentionSuggestions query={mention.text} people={people} onPick={pickPerson} />
          ) : null}
          {voice?.(addText)}
          {images}
          <CaptureCollectionChips
            selectedIds={capture.collectionIds}
            onChange={capture.setCollectionIds}
          />
          {extra}
          <CapturePriority value={capture.priority} onChange={capture.setPriority} />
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
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fields: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40, gap: 22 },
});
