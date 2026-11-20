import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import type { FontTokens } from '../theme/tokens';
import { typeScale, type TypeVariant } from '../theme/typography';

/** `accent` is the wine color that stays readable as text in both appearances. */
type TextTone = 'text' | 'muted' | 'accent';

export interface TextProps extends NativeTextProps {
  variant?: TypeVariant;
  tone?: TextTone;
  font?: keyof FontTokens;
}

const defaultFontByVariant: Record<TypeVariant, keyof FontTokens> = {
  display: 'display',
  displayWide: 'display',
  title: 'title',
  body: 'body',
  composer: 'body',
  caption: 'body',
  label: 'monoStrong',
};

export function Text({ variant = 'body', tone = 'text', font, style, ...props }: TextProps) {
  const { colors, fonts } = useTheme();
  const fontFamily = fonts[font ?? defaultFontByVariant[variant]];
  const color = tone === 'accent' ? colors.att : colors[tone];
  return (
    <NativeText
      style={[
        typeScale[variant],
        variant === 'label' && { textTransform: 'uppercase' },
        { color, fontFamily },
        style,
      ]}
      maxFontSizeMultiplier={2}
      {...props}
    />
  );
}
