import { applyListTyping } from '@recto/core';
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from '@recto/contracts';
import { Button, Text, typeScale, useTheme } from '@recto/ui';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useNoteEditor } from '../hooks/use-note-editor';
import { NoteCollectionsSection } from './note-collections-section';
import { NoteLinksSection } from './note-links-section';
import { NoteFavorite } from './note-favorite';
import { NoteRating } from './note-rating';
import { PriorityChip } from './priority-chip';

interface NoteScreenProps {
  noteId: string;
  /** Right under the text, always visible, such as the note's date. Composed by the route. */
  summary?: ReactNode;
  /** Shown after the text, such as the date section. Composed by the route. */
  extra?: ReactNode;
}

/** One note, edited in place: text, the collections it is in, its links and backlinks. */
export function NoteScreen({ noteId, summary, extra }: NoteScreenProps) {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const editor = useNoteEditor(noteId);
  // The text comes first; priority, date, repetition, collections and links wait behind one tap.
  const [showSettings, setShowSettings] = useState(false);

  if (editor.isLoading) return null;
  if (editor.isMissing) {
    return (
      <Text tone="muted" style={[styles.missing, { backgroundColor: colors.bg }]}>
        {t('errors.noteNotFound')}
      </Text>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <SyncStatus />
        <TextInput
          value={editor.title}
          onChangeText={editor.setTitle}
          placeholder={t('capture.titlePlaceholder')}
          placeholderTextColor={colors.muted}
          accessibilityLabel={t('capture.titlePlaceholder')}
          maxLength={NOTE_TITLE_MAX}
          style={[typeScale.title, styles.field, { color: colors.text, fontFamily: fonts.title }]}
        />
        <TextInput
          testID="note-content"
          value={editor.content}
          onChangeText={(next) => {
            editor.setContent(applyListTyping(editor.content, next));
          }}
          placeholder={t('capture.contentPlaceholder')}
          placeholderTextColor={colors.muted}
          accessibilityLabel={t('capture.contentPlaceholder')}
          maxLength={NOTE_CONTENT_MAX}
          multiline
          textAlignVertical="top"
          style={[
            typeScale.body,
            styles.field,
            styles.body,
            { color: colors.text, fontFamily: fonts.body },
          ]}
        />
        {summary}
        <View style={styles.marks}>
          <NoteRating noteId={noteId} />
          <NoteFavorite noteId={noteId} />
        </View>
        <Button
          testID="note-settings"
          label={showSettings ? t('note.hideSettings') : t('note.settings')}
          variant="secondary"
          accessibilityState={{ expanded: showSettings }}
          style={styles.settingsButton}
          onPress={() => {
            setShowSettings(!showSettings);
          }}
        />
        {showSettings ? (
          <View style={[styles.settings, { borderTopColor: colors.border }]}>
            <PriorityChip noteId={noteId} />
            {extra}
            <NoteCollectionsSection noteId={noteId} />
            <NoteLinksSection noteId={noteId} />
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  marks: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingsButton: { alignSelf: 'flex-start', marginTop: 8 },
  settings: {
    gap: 32,
    marginTop: 12,
    paddingTop: 24,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 48,
    gap: 12,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  field: { paddingVertical: 8 },
  // Grows with the text, so a short note keeps its date and settings close by.
  body: { minHeight: 48 },
  missing: { flex: 1, padding: 24, textAlign: 'center' },
});
