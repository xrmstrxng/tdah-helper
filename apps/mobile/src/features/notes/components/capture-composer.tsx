import { NOTE_CONTENT_MAX } from '@recto/contracts';
import { applyListTyping } from '@recto/core';
import { typeScale, useTheme } from '@recto/ui';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, type TextInputSelectionChangeEvent } from 'react-native';

/** Just over the modal's slide-in. */
const FOCUS_DELAY_MS = 400;

interface CaptureComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  /** Where the cursor is, for the "@" suggestions (rule 46). */
  onSelectionChange?: (event: TextInputSelectionChangeEvent) => void;
}

/**
 * The capture field. One kind of field for everything: a link is just text that contains a
 * web address, and the Links view finds it (notes and collections rule 39).
 */
export function CaptureComposer({ value, onChangeText, onSelectionChange }: CaptureComposerProps) {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const label = t('capture.contentPlaceholder');
  // The sheet slides in first; a focus asked before that is lost on iOS, so it is asked again.
  const input = useRef<TextInput>(null);
  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), FOCUS_DELAY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  return (
    <TextInput
      ref={input}
      value={value}
      testID="capture-content"
      onChangeText={(next) => {
        onChangeText(applyListTyping(value, next));
      }}
      onSelectionChange={onSelectionChange}
      placeholder={label}
      placeholderTextColor={colors.muted}
      accessibilityLabel={label}
      maxLength={NOTE_CONTENT_MAX}
      multiline
      autoFocus
      textAlignVertical="top"
      style={[typeScale.composer, styles.content, { color: colors.text, fontFamily: fonts.body }]}
    />
  );
}

const styles = StyleSheet.create({
  content: { minHeight: 120, paddingVertical: 4 },
});
