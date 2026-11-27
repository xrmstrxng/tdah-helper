import { completeMention, findMentionQuery } from '@recto/core';
import { Button, Text, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useCaptureCollections } from '../hooks/use-capture-collections';
import { useCaptureNote, type CaptureResult } from '../hooks/use-capture-note';
import { CaptureCollectionChips } from './capture-collection-chips';
import { CaptureComposer } from './capture-composer';
import { CapturePriority } from './capture-priority';
import { CaptureSuggestions } from './capture-suggestions';
import { CaptureToolbar, type CapturePanel } from './capture-toolbar';
import { MentionSuggestions } from './mention-suggestions';

interface CaptureScreenProps {
  collectionId?: string | undefined;
  /** The panel behind the clock, such as "Recap". Composed by the route. */
  extra?: ReactNode;
  /** The clock's option has a value (a date read or picked, or "later"): the panel stays open. */
  extraIsSet?: boolean;
  /** The text as it changes, for whoever reads dates from it. */
  onTextChange?: (text: string) => void;
  /** Runs once the note exists, before leaving: for example to save its recap. */
  onSaved?: (noteId: string) => Promise<void>;
  /** Changes the text right before saving, such as removing a date that became the event. */
  cleanContent?: (content: string) => string;
  /** The microphone on the toolbar; `addText` appends to the note. */
  voice?: (addText: (text: string) => void) => ReactNode;
  /** The camera and the clip on the toolbar. */
  imageButtons?: ReactNode;
  /** Under the toolbar: the images picked before the note exists. */
  images?: ReactNode;
}

/**
 * Capture in under 3 seconds: a sheet with the keyboard up, and nothing below the text is
 * mandatory (principle 1). Under the text, one row of icons; each option opens on a tap.
 */
export function CaptureScreen(props: CaptureScreenProps) {
  const { collectionId, extra, extraIsSet = false, onTextChange, onSaved, cleanContent } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // The sheet is a modal, where the usual keyboard avoidance misjudges the keyboard; the height
  // the system announces lifts the toolbar so it always sits right above the keys.
  const lift = useSharedValue(0);
  useEffect(() => {
    const isIos = Platform.OS === 'ios';
    const show = Keyboard.addListener(isIos ? 'keyboardWillShow' : 'keyboardDidShow', (event) => {
      lift.set(withTiming(event.endCoordinates.height, { duration: event.duration || 250 }));
    });
    const hide = Keyboard.addListener(isIos ? 'keyboardWillHide' : 'keyboardDidHide', (event) => {
      lift.set(withTiming(0, { duration: event.duration || 250 }));
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [lift]);
  const liftStyle = useAnimatedStyle(() => ({ paddingBottom: lift.get() }));
  const capture = useCaptureNote(collectionId);
  const [saved, setSaved] = useState<CaptureResult | undefined>(undefined);
  const [panel, setPanel] = useState<CapturePanel | undefined>(undefined);
  const { people, about, spaces } = useCaptureCollections();
  // Rule 46: "@le" offers Léo and Lena; picking one names them and puts the note on their page.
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

  const isSet: Record<CapturePanel, boolean> = {
    when: extraIsSet,
    about: capture.collectionIds.length > 0,
    priority: capture.priority !== undefined,
  };
  return (
    <Animated.View style={[styles.screen, { backgroundColor: colors.bg }, liftStyle]}>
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
        <>
          <ScrollView contentContainerStyle={styles.fields} keyboardShouldPersistTaps="handled">
            <CaptureComposer
              value={capture.content}
              onChangeText={capture.setContent}
              highlights={about
                .filter((choice) => capture.collectionIds.includes(choice.id))
                .map((choice) => choice.name)}
              onSelectionChange={(event) => {
                setCursor(event.nativeEvent.selection.end);
              }}
            />
            {mention ? (
              <MentionSuggestions query={mention.text} people={people} onPick={pickPerson} />
            ) : null}
            {props.images}
          </ScrollView>
          {/* Docked above the keyboard, like a composer: the panel opens right over its icon. */}
          <View
            style={[
              styles.dock,
              { borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 6) },
            ]}
          >
            {panel === 'when' || extraIsSet ? <View style={styles.panel}>{extra}</View> : null}
            {panel === 'about' ? (
              <View style={styles.panel}>
                <CaptureCollectionChips
                  selectedIds={capture.collectionIds}
                  onChange={capture.setCollectionIds}
                />
              </View>
            ) : null}
            {panel === 'priority' ? (
              <View style={styles.panel}>
                <CapturePriority value={capture.priority} onChange={capture.setPriority} />
              </View>
            ) : null}
            <CaptureToolbar
              leading={
                <>
                  {props.voice?.(addText)}
                  {props.imageButtons}
                </>
              }
              open={panel}
              isSet={isSet}
              hasAbout={about.length > 0 || spaces.length > 0}
              onToggle={(next) => {
                setPanel(panel === next ? undefined : next);
              }}
            />
          </View>
        </>
      ) : null}
    </Animated.View>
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
  fields: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 18 },
  dock: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  panel: { paddingHorizontal: 8, paddingTop: 10 },
});
