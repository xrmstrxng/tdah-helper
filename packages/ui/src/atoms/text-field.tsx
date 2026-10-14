import { useId, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { radius } from '../theme/shape';
import { useTheme } from '../theme/theme-provider';
import { typeScale } from '../theme/typography';
import { Text } from './text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Already translated. Shown under the field and announced by screen readers. */
  error?: string | undefined;
  hint?: string | undefined;
  /** Rendered inside the field, after the text (for example a show password button). */
  accessory?: ReactNode;
}

export function TextField({ label, error, hint, accessory, ...props }: TextFieldProps) {
  const { colors, fonts } = useTheme();
  const describedBy = useId();
  const message = error ?? hint;
  return (
    <View style={styles.container}>
      <Text variant="caption" font="bodyStrong">
        {label}
      </Text>
      <View
        style={[
          styles.box,
          {
            backgroundColor: colors.surface,
            // Error state does not rely on color alone: thicker border plus a message.
            borderColor: error ? colors.text : colors.border,
            borderWidth: error ? 2 : 1,
          },
        ]}
      >
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={message}
          aria-describedby={message ? describedBy : undefined}
          aria-invalid={Boolean(error)}
          placeholderTextColor={colors.muted}
          style={[styles.input, typeScale.body, { color: colors.text, fontFamily: fonts.body }]}
          maxFontSizeMultiplier={2}
          {...props}
        />
        {accessory}
      </View>
      {error ? (
        // `late` text is only legible on `lateBg` (contrast.test.ts checks that pair).
        <Text
          nativeID={describedBy}
          variant="caption"
          font="bodyStrong"
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: colors.late, backgroundColor: colors.lateBg }]}
        >
          {error}
        </Text>
      ) : hint ? (
        <Text nativeID={describedBy} variant="caption" tone="muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  box: {
    minHeight: 52,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  input: { flex: 1, alignSelf: 'stretch', paddingHorizontal: 16 },
  error: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.control,
    overflow: 'hidden',
  },
});
