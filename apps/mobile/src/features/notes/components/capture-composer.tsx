import { NOTE_CONTENT_MAX } from '@recto/contracts';
import { applyListTyping } from '@recto/core';
import { Text, typeScale, useTheme } from '@recto/ui';
import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Platform,
  StyleSheet,
  TextInput,
  type TextInputSelectionChangeEvent,
  type TextStyle,
} from 'react-native';

/** Just over the modal's slide-in. */
const FOCUS_DELAY_MS = 400;

const isWeb = Platform.OS === 'web';

interface CaptureComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  /** Where the cursor is, for the "@" suggestions (rule 46). */
  onSelectionChange?: (event: TextInputSelectionChangeEvent) => void;
  /** Names of the people the note is about: shown in navy, underlined, where they appear. */
  highlights?: readonly string[];
}

const escapeForRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The text split around the highlighted names, each name as a styled span. */
function renderHighlighted(text: string, names: readonly string[], color: string): ReactNode {
  const known = names.filter((name) => name.trim() !== '');
  if (known.length === 0) return text;
  const pattern = new RegExp(`(${known.map(escapeForRegExp).join('|')})`, 'giu');
  return text.split(pattern).map((piece, index) =>
    index % 2 === 1 ? (
      <Text key={String(index)} style={{ color, textDecorationLine: 'underline' }}>
        {piece}
      </Text>
    ) : (
      piece
    ),
  );
}

/**
 * The capture field. One kind of field for everything: a link is just text that contains a
 * web address, and the Links view finds it (notes and collections rule 39). The names of the
 * people picked for the note read as mentions (rule 46) on the phone; styled text inside a
 * field is native only, so the web shows the plain text. On the web the browser's focus ring
 * is off: the field is the screen and opens focused, so the ring only framed it in white
 * (maintainer, 2026-12-01).
 */
export function CaptureComposer({
  value,
  onChangeText,
  onSelectionChange,
  highlights = [],
}: CaptureComposerProps) {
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
      style={[
        typeScale.composer,
        styles.content,
        isWeb ? webStyle : null,
        { color: colors.text, fontFamily: fonts.body },
      ]}
      value={isWeb ? value : undefined}
    >
      {isWeb ? null : (
        <Text style={[typeScale.composer, { color: colors.text, fontFamily: fonts.body }]}>
          {renderHighlighted(value, highlights, colors.att)}
        </Text>
      )}
    </TextInput>
  );
}

const styles = StyleSheet.create({
  content: { minHeight: 120, paddingVertical: 4 },
});

// React Native's types list only the native outline styles; react-native-web takes the CSS
// `none`, the one value the browser honors (it keeps its ring over a zero width).
const webStyle = { outlineStyle: 'none' } as unknown as TextStyle;
