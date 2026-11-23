import { NOTE_CONTENT_MAX } from '@recto/contracts';
import { applyListTyping } from '@recto/core';
import { typeScale, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput } from 'react-native';

interface CaptureComposerProps {
  value: string;
  onChangeText: (text: string) => void;
}

/**
 * The capture field. One kind of field for everything: a link is just text that contains a
 * web address, and the Links view finds it (notes and collections rule 39).
 */
export function CaptureComposer({ value, onChangeText }: CaptureComposerProps) {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const label = t('capture.contentPlaceholder');
  return (
    <TextInput
      value={value}
      testID="capture-content"
      onChangeText={(next) => {
        onChangeText(applyListTyping(value, next));
      }}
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
  content: { minHeight: 160, paddingVertical: 4 },
});
