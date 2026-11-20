import { NOTE_CONTENT_MAX } from '@recto/contracts';
import { applyListTyping } from '@recto/core';
import { radius, typeScale, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput } from 'react-native';
import type { CaptureMode } from './capture-mode-switch';

interface CaptureComposerProps {
  mode: CaptureMode;
  value: string;
  onChangeText: (text: string) => void;
}

/** The capture field: large text for a thought, a mono single line for a link. */
export function CaptureComposer({ mode, value, onChangeText }: CaptureComposerProps) {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const isLink = mode === 'link';
  const label = isLink ? t('capture.linkPlaceholder') : t('capture.contentPlaceholder');
  return (
    <TextInput
      // A new field per mode, so the keyboard type and line mode switch cleanly.
      key={mode}
      value={value}
      testID="capture-content"
      onChangeText={(next) => {
        onChangeText(isLink ? next : applyListTyping(value, next));
      }}
      placeholder={label}
      placeholderTextColor={colors.muted}
      accessibilityLabel={label}
      maxLength={NOTE_CONTENT_MAX}
      multiline={!isLink}
      autoFocus
      autoCapitalize={isLink ? 'none' : 'sentences'}
      autoCorrect={!isLink}
      keyboardType={isLink ? 'url' : 'default'}
      textAlignVertical="top"
      style={[
        isLink ? typeScale.body : typeScale.composer,
        isLink ? [styles.link, { backgroundColor: colors.surface }] : styles.content,
        { color: colors.text, fontFamily: isLink ? fonts.mono : fonts.body },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  content: { minHeight: 160, paddingVertical: 4 },
  link: { minHeight: 52, paddingHorizontal: 16, borderRadius: radius.control },
});
