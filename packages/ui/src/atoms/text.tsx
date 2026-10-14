import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import type { FontTokens } from '../theme/tokens';
import { typeScale, type TypeVariant } from '../theme/typography';

type TextTone = 'text' | 'muted';

export interface TextProps extends NativeTextProps {
  variant?: TypeVariant;
  tone?: TextTone;
  font?: keyof FontTokens;
}

const defaultFontByVariant: Record<TypeVariant, keyof FontTokens> = {
  display: 'title',
  title: 'title',
  body: 'body',
  caption: 'body',
};

export function Text({ variant = 'body', tone = 'text', font, style, ...props }: TextProps) {
  const { colors, fonts } = useTheme();
  const fontFamily = fonts[font ?? defaultFontByVariant[variant]];
  return (
    <NativeText
      style={[typeScale[variant], { color: colors[tone], fontFamily }, style]}
      maxFontSizeMultiplier={2}
      {...props}
    />
  );
}
